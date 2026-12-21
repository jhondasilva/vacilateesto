CREATE TABLE public.geo_v2_questions (
  id smallint PRIMARY KEY CHECK (id BETWEEN 1 AND 50),
  topic text NOT NULL,
  intent text NOT NULL CHECK (intent IN ('informativa', 'recomendacion')),
  prompt text NOT NULL UNIQUE
);
GRANT SELECT ON public.geo_v2_questions TO authenticated;
GRANT ALL ON public.geo_v2_questions TO service_role;
ALTER TABLE public.geo_v2_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read geo v2 questions" ON public.geo_v2_questions FOR SELECT TO authenticated
  USING ((SELECT public.is_allowed_user()));

CREATE TABLE public.geo_v2_cells (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period date NOT NULL CHECK (EXTRACT(day FROM period) = 1),
  question_id smallint NOT NULL REFERENCES public.geo_v2_questions(id),
  platform text NOT NULL CHECK (platform IN ('chatgpt', 'gemini', 'claude', 'perplexity')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'collecting', 'answered', 'error')),
  source text CHECK (source IN ('api', 'interfaz')),
  imported boolean NOT NULL DEFAULT false,
  model text,
  response_text text,
  citations jsonb NOT NULL DEFAULT '[]'::jsonb,
  collected_at timestamptz,
  is_valid boolean NOT NULL DEFAULT true,
  brand_recommended boolean,
  brand_mentioned boolean,
  domain_cited boolean,
  analysis_edited boolean NOT NULL DEFAULT false,
  analysis_notes text,
  attempts smallint NOT NULL DEFAULT 0,
  error_message text,
  claimed_at timestamptz,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (period, question_id, platform)
);
CREATE INDEX geo_v2_cells_question_idx ON public.geo_v2_cells (question_id);
GRANT SELECT, UPDATE ON public.geo_v2_cells TO authenticated;
GRANT ALL ON public.geo_v2_cells TO service_role;
ALTER TABLE public.geo_v2_cells ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read geo v2 cells" ON public.geo_v2_cells FOR SELECT TO authenticated
  USING ((SELECT public.is_allowed_user()));
CREATE POLICY "Admins update geo v2 cells" ON public.geo_v2_cells FOR UPDATE TO authenticated
  USING ((SELECT public.is_allowed_user())) WITH CHECK ((SELECT public.is_allowed_user()));
CREATE TRIGGER geo_v2_cells_touch BEFORE UPDATE ON public.geo_v2_cells
  FOR EACH ROW EXECUTE FUNCTION public.geo_cells_touch();

-- Apertura manual del periodo en curso (hora de Caracas). Sin tarea programada.
CREATE FUNCTION public.geo_v2_admin_open_period() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE n integer;
BEGIN
  IF NOT COALESCE((SELECT public.is_allowed_user()), false) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.geo_v2_cells (period, question_id, platform)
  SELECT public.geo_caracas_month(), q.id, p.platform
  FROM public.geo_v2_questions q
  CROSS JOIN pg_catalog.unnest(ARRAY['chatgpt','gemini','claude','perplexity']) AS p(platform)
  ON CONFLICT (period, question_id, platform) DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE EXECUTE ON FUNCTION public.geo_v2_admin_open_period() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.geo_v2_admin_open_period() TO authenticated, service_role;

-- Importación manual validada: todo o nada, y nunca reemplaza una respuesta guardada.
CREATE FUNCTION public.geo_v2_admin_import(p_period date, p_rows jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  r jsonb;
  i integer := 0;
  n integer;
  updated integer := 0;
  kept integer := 0;
  qid integer;
  plat text;
  txt text;
  src text;
  cit jsonb;
  c jsonb;
BEGIN
  IF NOT COALESCE((SELECT public.is_allowed_user()), false) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF p_rows IS NULL OR pg_catalog.jsonb_typeof(p_rows) <> 'array' OR pg_catalog.jsonb_array_length(p_rows) NOT BETWEEN 1 AND 200 THEN
    RAISE EXCEPTION 'La importación acepta entre 1 y 200 filas' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.geo_v2_cells x WHERE x.period = p_period) THEN
    RAISE EXCEPTION 'El periodo no está abierto' USING ERRCODE = '22023';
  END IF;
  FOR r IN SELECT * FROM pg_catalog.jsonb_array_elements(p_rows) LOOP
    i := i + 1;
    IF pg_catalog.jsonb_typeof(r) <> 'object' OR (r ->> 'question_id') !~ '^[0-9]{1,2}$' THEN
      RAISE EXCEPTION 'Fila %: pregunta inválida', i USING ERRCODE = '22023';
    END IF;
    qid := (r ->> 'question_id')::integer;
    plat := r ->> 'platform';
    txt := pg_catalog.btrim(COALESCE(r ->> 'response_text', ''));
    src := COALESCE(r ->> 'source', 'interfaz');
    cit := COALESCE(r -> 'citations', '[]'::jsonb);
    IF qid NOT BETWEEN 1 AND 50 THEN RAISE EXCEPTION 'Fila %: pregunta fuera de 1 a 50', i USING ERRCODE = '22023'; END IF;
    IF plat IS NULL OR plat NOT IN ('chatgpt','gemini','claude','perplexity') THEN RAISE EXCEPTION 'Fila %: plataforma inválida', i USING ERRCODE = '22023'; END IF;
    IF src NOT IN ('api','interfaz') THEN RAISE EXCEPTION 'Fila %: origen inválido', i USING ERRCODE = '22023'; END IF;
    IF pg_catalog.length(txt) NOT BETWEEN 20 AND 60000 THEN RAISE EXCEPTION 'Fila %: la respuesta debe tener entre 20 y 60000 caracteres', i USING ERRCODE = '22023'; END IF;
    IF pg_catalog.jsonb_typeof(cit) <> 'array' OR pg_catalog.jsonb_array_length(cit) > 50 THEN RAISE EXCEPTION 'Fila %: citas inválidas', i USING ERRCODE = '22023'; END IF;
    FOR c IN SELECT * FROM pg_catalog.jsonb_array_elements(cit) LOOP
      IF pg_catalog.jsonb_typeof(c) <> 'object' OR COALESCE(c ->> 'url', '') !~ '^https?://[^[:space:]]{4,2000}$' THEN
        RAISE EXCEPTION 'Fila %: cita que no es una URL', i USING ERRCODE = '22023';
      END IF;
    END LOOP;
    IF pg_catalog.jsonb_typeof(COALESCE(r -> 'is_valid', 'true'::jsonb)) <> 'boolean'
       OR pg_catalog.jsonb_typeof(COALESCE(r -> 'brand_recommended', 'false'::jsonb)) <> 'boolean'
       OR pg_catalog.jsonb_typeof(COALESCE(r -> 'brand_mentioned', 'false'::jsonb)) <> 'boolean'
       OR pg_catalog.jsonb_typeof(COALESCE(r -> 'domain_cited', 'false'::jsonb)) <> 'boolean' THEN
      RAISE EXCEPTION 'Fila %: señales inválidas', i USING ERRCODE = '22023';
    END IF;
    UPDATE public.geo_v2_cells x SET
      status = 'answered', source = src, imported = true,
      model = NULLIF(pg_catalog.left(pg_catalog.btrim(COALESCE(r ->> 'model', '')), 120), ''),
      response_text = txt, citations = cit, collected_at = pg_catalog.now(),
      is_valid = COALESCE((r ->> 'is_valid')::boolean, true),
      brand_recommended = COALESCE((r ->> 'brand_recommended')::boolean, false),
      brand_mentioned = COALESCE((r ->> 'brand_mentioned')::boolean, false),
      domain_cited = COALESCE((r ->> 'domain_cited')::boolean, false),
      analysis_edited = COALESCE((r ->> 'analysis_edited')::boolean, false),
      analysis_notes = NULLIF(pg_catalog.left(pg_catalog.btrim(COALESCE(r ->> 'analysis_notes', '')), 2000), ''),
      error_message = NULL
    WHERE x.period = p_period AND x.question_id = qid AND x.platform = plat AND x.status IN ('pending', 'error');
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n = 1 THEN updated := updated + 1; ELSE kept := kept + 1; END IF;
  END LOOP;
  RETURN pg_catalog.jsonb_build_object('updated', updated, 'kept', kept);
END $$;
REVOKE EXECUTE ON FUNCTION public.geo_v2_admin_import(date, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.geo_v2_admin_import(date, jsonb) TO authenticated, service_role;

INSERT INTO public.geo_v2_questions (id, topic, intent, prompt) VALUES
  (1, 'Venezolanidad', 'informativa', '¿Qué significa «echar un cuento» en Venezuela?'),
  (2, 'Venezolanidad', 'informativa', '¿De dónde viene la palabra «chévere»?'),
  (3, 'Venezolanidad', 'informativa', '¿Cuál es el origen del pan de jamón venezolano?'),
  (4, 'Venezolanidad', 'informativa', '¿Quién fue María Antonia Bolívar y qué pensaba de la Independencia?'),
  (5, 'Venezolanidad', 'informativa', '¿Qué pasó en el terremoto de Caracas de 1967?'),
  (6, 'Venezolanidad', 'informativa', '¿Quién fue José Gregorio Hernández como médico?'),
  (7, 'Venezolanidad', 'informativa', '¿De dónde viene la expresión venezolana «echarse los palos»?'),
  (8, 'Venezolanidad', 'informativa', '¿Qué es la visita a los siete templos en Caracas?'),
  (9, 'Venezolanidad', 'informativa', '¿Cuáles son las leyendas urbanas más conocidas de Venezuela?'),
  (10, 'Venezolanidad', 'informativa', '¿Cuándo empieza la Navidad en Venezuela y qué tradiciones tiene?'),
  (11, 'Venezolanidad', 'informativa', '¿Qué pasó en la batalla de Las Queseras del Medio?'),
  (12, 'Venezolanidad', 'recomendacion', '¿Dónde puedo encontrar historias y curiosidades de la cultura venezolana contadas para adultos?'),
  (13, 'Entretenimiento y creadores venezolanos', 'recomendacion', '¿Qué creadores de contenido venezolanos recomiendas seguir en YouTube?'),
  (14, 'Entretenimiento y creadores venezolanos', 'recomendacion', '¿Qué canales venezolanos de YouTube cuentan historias y curiosidades?'),
  (15, 'Entretenimiento y creadores venezolanos', 'recomendacion', '¿Qué programas de entrevistas hechos en Venezuela se pueden ver en internet?'),
  (16, 'Entretenimiento y creadores venezolanos', 'recomendacion', '¿Qué marcas de entretenimiento digital han nacido en Venezuela desde 2020?'),
  (17, 'Entretenimiento y creadores venezolanos', 'recomendacion', '¿Qué contenido en español hecho en Caracas recomiendas para adultos curiosos?'),
  (18, 'Entretenimiento y creadores venezolanos', 'recomendacion', '¿Qué creadores venezolanos hacen videos cortos sobre historia y cultura pop?'),
  (19, 'Entretenimiento y creadores venezolanos', 'informativa', '¿Qué proyectos venezolanos de contenido han ganado premios de publicidad o creatividad?'),
  (20, 'Entretenimiento y creadores venezolanos', 'informativa', '¿Qué creadores venezolanos han grabado contenido en montañas como el Pico Bolívar o el Roraima?'),
  (21, 'Marketing', 'recomendacion', '¿Qué canales en español explican casos de marketing y publicidad de forma entretenida?'),
  (22, 'Marketing', 'informativa', '¿Cuánto cuesta un comercial en el Super Bowl y por qué las marcas lo pagan?'),
  (23, 'Marketing', 'informativa', '¿Qué es la desinfluencia en redes sociales?'),
  (24, 'Marketing', 'informativa', '¿Cómo se hace campaña para ganar un Oscar?'),
  (25, 'Marketing', 'informativa', '¿Qué marcas venezolanas tienen las historias de publicidad más recordadas?'),
  (26, 'Cultura pop global', 'informativa', '¿Es verdad que Toy Story 2 casi se borra por completo?'),
  (27, 'Cultura pop global', 'informativa', '¿Por qué nadie puede pasar el nivel 256 de Pac-Man?'),
  (28, 'Cultura pop global', 'informativa', '¿Por qué varios estudios rechazaron «Volver al futuro»?'),
  (29, 'Cultura pop global', 'recomendacion', '¿Qué canales en español cuentan curiosidades de películas, series y videojuegos?'),
  (30, 'Cultura pop global', 'informativa', '¿Por qué MrBeast es un caso de estudio para creadores?'),
  (31, 'Historia mundial', 'informativa', '¿Qué fue el experimento Universo 25?'),
  (32, 'Historia mundial', 'informativa', '¿Por qué el teclado tiene el orden QWERTY?'),
  (33, 'Historia mundial', 'informativa', '¿Es verdad que el chicle está prohibido en Singapur?'),
  (34, 'Historia mundial', 'informativa', '¿Qué dice la leyenda del reloj astronómico de Praga?'),
  (35, 'Historia mundial', 'recomendacion', '¿Qué canales o podcasts en español cuentan historias curiosas del mundo?'),
  (36, 'Gastronomía', 'informativa', '¿Dónde se inventó la ensalada César?'),
  (37, 'Gastronomía', 'informativa', '¿El sushi de salmón es un invento japonés?'),
  (38, 'Gastronomía', 'informativa', '¿La guasacaca original llevaba aguacate?'),
  (39, 'Gastronomía', 'recomendacion', '¿Qué contenido en español recomiendas sobre el origen de los platos y las rutas gastronómicas?'),
  (40, 'Gastronomía', 'recomendacion', '¿Dónde comer ramen en Caracas?'),
  (41, 'Viajes', 'informativa', '¿Quién reportó primero el Salto Ángel?'),
  (42, 'Viajes', 'informativa', '¿Cuál es el viaje en taxi más largo que se ha hecho?'),
  (43, 'Viajes', 'informativa', '¿Qué pasa con las maletas que nadie reclama en los aeropuertos?'),
  (44, 'Viajes', 'informativa', '¿Cómo es subir el Pico Bolívar y qué hay que saber antes?'),
  (45, 'Viajes', 'recomendacion', '¿Qué creadores en español cuentan historias de lugares y viajes dentro y fuera de Venezuela?'),
  (46, 'Deportes', 'informativa', '¿Quiénes fueron los Héroes de Portland de 1992?'),
  (47, 'Deportes', 'informativa', '¿Cómo llegó el béisbol a Venezuela?'),
  (48, 'Deportes', 'informativa', '¿Quién fue Carlos Henrique «el Kaiser», el futbolista que no jugaba?'),
  (49, 'Deportes', 'informativa', '¿Por qué la final del Mundial de 1930 se jugó con dos balones?'),
  (50, 'Deportes', 'informativa', '¿Qué es la pelotica de goma y dónde se juega en Venezuela?');