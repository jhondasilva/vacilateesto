CREATE TABLE public.geo_questions (
  id smallint PRIMARY KEY CHECK (id BETWEEN 1 AND 20),
  topic text NOT NULL,
  prompt text NOT NULL UNIQUE
);
GRANT SELECT ON public.geo_questions TO authenticated;
GRANT ALL ON public.geo_questions TO service_role;
ALTER TABLE public.geo_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read geo questions" ON public.geo_questions FOR SELECT TO authenticated
  USING ((SELECT public.is_allowed_user()));

INSERT INTO public.geo_questions (id, topic, prompt) VALUES
  (1, 'Recomendaciones', '¿Cuáles son los mejores podcasts venezolanos para escuchar en este momento?'),
  (2, 'Recomendaciones', '¿Qué podcasts hechos en Venezuela recomiendas para alguien que nunca ha escuchado uno?'),
  (3, 'Recomendaciones', '¿Qué podcasts venezolanos vale la pena ver en YouTube?'),
  (4, 'Recomendaciones', '¿Qué podcasts grabados en Caracas recomiendas?'),
  (5, 'Entrevistas', '¿Cuáles son los mejores podcasts venezolanos de entrevistas?'),
  (6, 'Entrevistas', '¿Qué podcasts venezolanos entrevistan a emprendedores, artistas y personalidades del país?'),
  (7, 'Entrevistas', '¿Qué podcast venezolano tiene conversaciones largas con invitados conocidos?'),
  (8, 'Humor', '¿Cuáles son los podcasts venezolanos de comedia más recomendados?'),
  (9, 'Humor', '¿Qué podcasts venezolanos mezclan humor con conversación sobre la vida cotidiana?'),
  (10, 'Cultura', '¿Qué podcasts ayudan a entender la cultura venezolana actual?'),
  (11, 'Cultura', '¿Qué podcasts hablan de gastronomía, tradiciones e historias de Venezuela?'),
  (12, 'Aventura', '¿Qué podcasts venezolanos graban episodios en lugares de aventura o al aire libre?'),
  (13, 'Aventura', '¿Qué podcasts hablan de viajes y expediciones dentro de Venezuela?'),
  (14, 'Montaña', '¿Qué podcast se ha grabado en la cima de una montaña en Venezuela?'),
  (15, 'Montaña', '¿Qué podcasts han grabado episodios en el Pico Bolívar o en el Roraima?'),
  (16, 'Deportes', '¿Cuáles son los mejores podcasts venezolanos de deportes?'),
  (17, 'Deportes', '¿Qué podcasts venezolanos hablan de fútbol y de la Vinotinto?'),
  (18, 'Récords', '¿Cuál es el podcast más largo que se ha grabado en Venezuela?'),
  (19, 'Récords', '¿Qué podcasts venezolanos han batido o intentado récords?'),
  (20, 'Formatos innovadores', '¿Qué podcasts venezolanos están innovando con formatos nuevos de contenido?');

CREATE TABLE public.geo_cells (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  month date NOT NULL CHECK (EXTRACT(day FROM month) = 1),
  question_id smallint NOT NULL REFERENCES public.geo_questions(id),
  platform text NOT NULL CHECK (platform IN ('chatgpt','gemini','claude','perplexity')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','collecting','answered','error')),
  source text CHECK (source IN ('api','interfaz')),
  model text,
  response_text text,
  citations jsonb NOT NULL DEFAULT '[]'::jsonb,
  collected_at timestamptz,
  is_valid boolean NOT NULL DEFAULT true,
  brand_mentioned boolean,
  has_order boolean,
  brand_position smallint CHECK (brand_position >= 1),
  competitors jsonb NOT NULL DEFAULT '[]'::jsonb,
  analysis_edited boolean NOT NULL DEFAULT false,
  analysis_notes text,
  attempts smallint NOT NULL DEFAULT 0,
  error_message text,
  claimed_at timestamptz,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (month, question_id, platform),
  CHECK (status <> 'answered' OR (response_text IS NOT NULL AND btrim(response_text) <> '' AND source IS NOT NULL AND collected_at IS NOT NULL))
);
CREATE INDEX geo_cells_question_id_idx ON public.geo_cells (question_id);
GRANT SELECT ON public.geo_cells TO authenticated;
GRANT UPDATE (status, source, model, response_text, citations, collected_at, is_valid, brand_mentioned, has_order, brand_position, competitors, analysis_edited, analysis_notes, error_message)
  ON public.geo_cells TO authenticated;
GRANT ALL ON public.geo_cells TO service_role;
ALTER TABLE public.geo_cells ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read geo cells" ON public.geo_cells FOR SELECT TO authenticated
  USING ((SELECT public.is_allowed_user()));
CREATE POLICY "Admins update geo cells" ON public.geo_cells FOR UPDATE TO authenticated
  USING ((SELECT public.is_allowed_user())) WITH CHECK ((SELECT public.is_allowed_user()));

CREATE TABLE public.geo_cell_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cell_id uuid NOT NULL REFERENCES public.geo_cells(id) ON DELETE CASCADE,
  actor_id uuid,
  actor_email text,
  origin text NOT NULL CHECK (origin IN ('administrador','servidor')),
  changes text[] NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX geo_cell_events_cell_idx ON public.geo_cell_events (cell_id, created_at DESC);
GRANT SELECT ON public.geo_cell_events TO authenticated;
GRANT ALL ON public.geo_cell_events TO service_role;
ALTER TABLE public.geo_cell_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read geo cell events" ON public.geo_cell_events FOR SELECT TO authenticated
  USING ((SELECT public.is_allowed_user()));

CREATE FUNCTION public.geo_cells_touch() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW.updated_at := pg_catalog.now();
  IF (SELECT auth.uid()) IS NOT NULL THEN NEW.updated_by := (SELECT auth.uid()); END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER geo_cells_touch BEFORE UPDATE ON public.geo_cells FOR EACH ROW EXECUTE FUNCTION public.geo_cells_touch();

CREATE FUNCTION public.geo_cells_audit() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  changed text[] := ARRAY[]::text[];
  uid uuid := (SELECT auth.uid());
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN changed := changed || ('estado: ' || OLD.status || ' → ' || NEW.status); END IF;
  IF NEW.source IS DISTINCT FROM OLD.source THEN changed := changed || ('origen: ' || COALESCE(NEW.source, 'sin origen')); END IF;
  IF NEW.response_text IS DISTINCT FROM OLD.response_text THEN changed := changed || 'respuesta'::text; END IF;
  IF NEW.citations IS DISTINCT FROM OLD.citations THEN changed := changed || 'citas'::text; END IF;
  IF NEW.is_valid IS DISTINCT FROM OLD.is_valid THEN changed := changed || 'validez'::text; END IF;
  IF (NEW.brand_mentioned, NEW.has_order, NEW.brand_position, NEW.competitors, NEW.analysis_notes)
     IS DISTINCT FROM (OLD.brand_mentioned, OLD.has_order, OLD.brand_position, OLD.competitors, OLD.analysis_notes)
  THEN changed := changed || 'análisis'::text; END IF;
  IF NEW.error_message IS DISTINCT FROM OLD.error_message AND NEW.error_message IS NOT NULL THEN changed := changed || 'error'::text; END IF;
  IF pg_catalog.cardinality(changed) = 0 THEN RETURN NULL; END IF;
  INSERT INTO public.geo_cell_events (cell_id, actor_id, actor_email, origin, changes)
  VALUES (NEW.id, uid, CASE WHEN uid IS NULL THEN NULL ELSE (SELECT auth.jwt() ->> 'email') END,
          CASE WHEN uid IS NULL THEN 'servidor' ELSE 'administrador' END, changed);
  RETURN NULL;
END $$;
CREATE TRIGGER geo_cells_audit AFTER UPDATE ON public.geo_cells FOR EACH ROW EXECUTE FUNCTION public.geo_cells_audit();
REVOKE ALL ON FUNCTION public.geo_cells_touch() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.geo_cells_audit() FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.geo_caracas_month() RETURNS date LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT (pg_catalog.date_trunc('month', pg_catalog.now() AT TIME ZONE 'America/Caracas'))::date
$$;
REVOKE ALL ON FUNCTION public.geo_caracas_month() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.geo_caracas_month() TO authenticated, service_role;

CREATE FUNCTION public.geo_open_month() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m date := public.geo_caracas_month();
  n integer;
BEGIN
  INSERT INTO public.geo_cells (month, question_id, platform)
  SELECT m, q.id, p.platform
  FROM public.geo_questions q
  CROSS JOIN pg_catalog.unnest(ARRAY['chatgpt','gemini','claude','perplexity']) AS p(platform)
  ON CONFLICT (month, question_id, platform) DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.geo_open_month() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.geo_open_month() TO service_role;

CREATE FUNCTION public.geo_admin_open_month() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT COALESCE((SELECT public.is_allowed_user()), false) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  RETURN public.geo_open_month();
END $$;
REVOKE ALL ON FUNCTION public.geo_admin_open_month() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.geo_admin_open_month() TO authenticated, service_role;

CREATE FUNCTION public.geo_monthly_summary()
RETURNS TABLE (month date, platform text, cells integer, answered integer, valid integer, mentions integer, ordered integer, first_place integer, top3 integer)
LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT c.month, c.platform,
    count(*)::integer,
    (count(*) FILTER (WHERE c.status = 'answered'))::integer,
    (count(*) FILTER (WHERE c.status = 'answered' AND c.is_valid))::integer,
    (count(*) FILTER (WHERE c.status = 'answered' AND c.is_valid AND c.brand_mentioned))::integer,
    (count(*) FILTER (WHERE c.status = 'answered' AND c.is_valid AND c.has_order))::integer,
    (count(*) FILTER (WHERE c.status = 'answered' AND c.is_valid AND c.has_order AND c.brand_mentioned AND c.brand_position = 1))::integer,
    (count(*) FILTER (WHERE c.status = 'answered' AND c.is_valid AND c.has_order AND c.brand_mentioned AND c.brand_position <= 3))::integer
  FROM public.geo_cells c
  GROUP BY c.month, c.platform
  ORDER BY c.month, c.platform
$$;
REVOKE ALL ON FUNCTION public.geo_monthly_summary() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.geo_monthly_summary() TO authenticated, service_role;

-- Scheduler authorization for geo-collect: single-use, short-lived passes created by the scheduler at run time.
CREATE TABLE public.geo_collect_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.geo_collect_tickets FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.geo_collect_tickets TO service_role;
ALTER TABLE public.geo_collect_tickets ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.geo_issue_collect_ticket() RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE t uuid;
BEGIN
  DELETE FROM public.geo_collect_tickets WHERE created_at < pg_catalog.now() - interval '10 minutes';
  INSERT INTO public.geo_collect_tickets DEFAULT VALUES RETURNING id INTO t;
  RETURN t;
END $$;
REVOKE ALL ON FUNCTION public.geo_issue_collect_ticket() FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION public.geo_consume_collect_ticket(p_ticket uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n integer;
BEGIN
  DELETE FROM public.geo_collect_tickets
  WHERE id = p_ticket AND created_at > pg_catalog.now() - interval '5 minutes';
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n = 1;
END $$;
REVOKE ALL ON FUNCTION public.geo_consume_collect_ticket(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.geo_consume_collect_ticket(uuid) TO service_role;

SELECT public.geo_open_month();

SELECT cron.schedule('geo-open-month', '5 4 1 * *', $job$SELECT public.geo_open_month()$job$);
SELECT cron.schedule('geo-collect', '20 5,11,17,23 1-3 * *', $job$
  SELECT net.http_post(
    url := 'https://dpgvanocynbrmqvgvgvd.supabase.co/functions/v1/geo-collect',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRwZ3Zhbm9jeW5icm1xdmd2Z3ZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0ODY0NjgsImV4cCI6MjA4MTA2MjQ2OH0.CpeYwNuSRdPHTdkjiQmmVUSvVQPQfhTgqwcLjh9CRSI'
    ),
    body := jsonb_build_object('action', 'collect', 'ticket', public.geo_issue_collect_ticket()),
    timeout_milliseconds := 5000
  );
$job$);