CREATE TABLE public.yt_job_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.yt_job_tickets FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.yt_job_tickets TO service_role;
ALTER TABLE public.yt_job_tickets ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.yt_issue_job_ticket() RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE t uuid;
BEGIN
  DELETE FROM public.yt_job_tickets WHERE created_at < pg_catalog.now() - interval '10 minutes';
  INSERT INTO public.yt_job_tickets DEFAULT VALUES RETURNING id INTO t;
  RETURN t;
END $$;
REVOKE ALL ON FUNCTION public.yt_issue_job_ticket() FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION public.yt_consume_job_ticket(p_ticket uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n integer;
BEGIN
  DELETE FROM public.yt_job_tickets
  WHERE id = p_ticket AND created_at > pg_catalog.now() - interval '5 minutes';
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n = 1;
END $$;
REVOKE ALL ON FUNCTION public.yt_consume_job_ticket(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.yt_consume_job_ticket(uuid) TO service_role;

-- Catálogo: inserta videos nuevos y actualiza solo metadatos de los existentes.
-- Nunca cambia kind, is_available, indexed_at ni transcript_hash de una fila existente.
CREATE FUNCTION public.yt_catalog_upsert(p_rows jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_new text[]; v_upd integer;
BEGIN
  WITH ins AS (
    INSERT INTO public.yt_videos (video_id, title, description, published_at, duration_seconds, thumbnail_url, kind, view_count)
    SELECT DISTINCT ON (x.video_id) x.video_id, x.title, x.description, x.published_at, x.duration_seconds, x.thumbnail_url, x.kind, x.view_count
    FROM pg_catalog.jsonb_to_recordset(p_rows) AS x(video_id text, title text, description text, published_at timestamptz, duration_seconds integer, thumbnail_url text, kind text, view_count bigint)
    WHERE x.video_id ~ '^[A-Za-z0-9_-]{11}$' AND x.kind IN ('podcast','short') AND x.title IS NOT NULL AND x.duration_seconds > 0
    ON CONFLICT (video_id) DO NOTHING
    RETURNING video_id)
  SELECT pg_catalog.array_agg(video_id) INTO v_new FROM ins;

  UPDATE public.yt_videos v
  SET title = x.title, description = x.description, published_at = x.published_at,
      duration_seconds = x.duration_seconds, thumbnail_url = x.thumbnail_url, view_count = x.view_count
  FROM pg_catalog.jsonb_to_recordset(p_rows) AS x(video_id text, title text, description text, published_at timestamptz, duration_seconds integer, thumbnail_url text, kind text, view_count bigint)
  WHERE v.video_id = x.video_id AND x.title IS NOT NULL AND x.duration_seconds > 0
    AND (v.title, v.description, v.published_at, v.duration_seconds, v.thumbnail_url, v.view_count)
        IS DISTINCT FROM (x.title, x.description, x.published_at, x.duration_seconds, x.thumbnail_url, x.view_count);
  GET DIAGNOSTICS v_upd = ROW_COUNT;

  RETURN pg_catalog.jsonb_build_object('inserted', COALESCE(pg_catalog.array_length(v_new, 1), 0), 'updated', v_upd, 'inserted_ids', COALESCE(pg_catalog.to_jsonb(v_new), '[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.yt_catalog_upsert(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.yt_catalog_upsert(jsonb) TO service_role;

-- Disponibilidad: solo para ids confirmados uno a uno por la reconciliación completa.
CREATE FUNCTION public.yt_catalog_set_availability(p_ids text[], p_available boolean) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n integer;
BEGIN
  UPDATE public.yt_videos SET is_available = p_available
  WHERE video_id = ANY(p_ids) AND is_available IS DISTINCT FROM p_available;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.yt_catalog_set_availability(text[], boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.yt_catalog_set_availability(text[], boolean) TO service_role;

-- Importa subtítulos de un video solo si existe, está disponible y no tiene bloques.
CREATE FUNCTION public.yt_import_transcript(p_video_id text, p_chunks jsonb, p_source text, p_actor text, p_hash text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_available boolean; n integer;
BEGIN
  SELECT is_available INTO v_available FROM public.yt_videos WHERE video_id = p_video_id FOR UPDATE;
  IF NOT FOUND THEN RETURN 'unknown_video'; END IF;
  IF NOT v_available THEN RETURN 'unavailable'; END IF;
  IF EXISTS (SELECT 1 FROM public.yt_transcript_chunks WHERE video_id = p_video_id) THEN RETURN 'has_transcript'; END IF;
  IF pg_catalog.jsonb_typeof(p_chunks) <> 'array' OR pg_catalog.jsonb_array_length(p_chunks) > 3000 THEN RETURN 'invalid'; END IF;

  INSERT INTO public.yt_transcript_chunks (video_id, chunk_index, start_seconds, end_seconds, text)
  SELECT p_video_id, (pg_catalog.row_number() OVER (ORDER BY x.s, x.e))::integer - 1, x.s, x.e, pg_catalog.btrim(x.t)
  FROM pg_catalog.jsonb_to_recordset(p_chunks) AS x(s numeric, e numeric, t text)
  WHERE x.s >= 0 AND x.e > x.s AND pg_catalog.length(pg_catalog.btrim(x.t)) > 0;
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n = 0 THEN RETURN 'empty'; END IF;

  UPDATE public.yt_videos SET indexed_at = pg_catalog.now(), transcript_hash = p_hash WHERE video_id = p_video_id;
  INSERT INTO public.yt_ingest_log (video_id, status, message, metadata)
  VALUES (p_video_id, 'indexed', 'Subtítulos importados', pg_catalog.jsonb_build_object('source', p_source, 'chunks_saved', n, 'actor', p_actor));
  RETURN 'imported';
END $$;
REVOKE ALL ON FUNCTION public.yt_import_transcript(text, jsonb, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.yt_import_transcript(text, jsonb, text, text, text) TO service_role;

-- Cobertura medida por bloques reales guardados, no por indexed_at.
CREATE FUNCTION public.yt_transcript_coverage() RETURNS TABLE(kind text, total integer, available integer, with_transcript integer, pending integer, indexed_without_chunks integer, newest_published timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT v.kind, pg_catalog.count(*)::integer,
    (pg_catalog.count(*) FILTER (WHERE v.is_available))::integer,
    (pg_catalog.count(*) FILTER (WHERE v.is_available AND c.video_id IS NOT NULL))::integer,
    (pg_catalog.count(*) FILTER (WHERE v.is_available AND c.video_id IS NULL))::integer,
    (pg_catalog.count(*) FILTER (WHERE v.is_available AND c.video_id IS NULL AND v.indexed_at IS NOT NULL))::integer,
    pg_catalog.max(v.published_at)
  FROM public.yt_videos v
  LEFT JOIN (SELECT DISTINCT video_id FROM public.yt_transcript_chunks) c ON c.video_id = v.video_id
  GROUP BY v.kind ORDER BY v.kind
$$;
REVOKE ALL ON FUNCTION public.yt_transcript_coverage() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.yt_transcript_coverage() TO service_role;

CREATE FUNCTION public.yt_pending_transcripts(p_limit integer) RETURNS TABLE(video_id text, title text, kind text, published_at timestamptz, duration_seconds integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT v.video_id, v.title, v.kind, v.published_at, v.duration_seconds
  FROM public.yt_videos v
  WHERE v.is_available AND NOT EXISTS (SELECT 1 FROM public.yt_transcript_chunks c WHERE c.video_id = v.video_id)
  ORDER BY (v.kind = 'podcast') DESC, v.published_at DESC NULLS LAST, v.video_id
  LIMIT LEAST(GREATEST(COALESCE(p_limit, 100), 1), 2000)
$$;
REVOKE ALL ON FUNCTION public.yt_pending_transcripts(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.yt_pending_transcripts(integer) TO service_role;

-- Lectura pública: solo tiempos y texto de episodios largos públicos y disponibles.
CREATE FUNCTION public.yt_public_transcript(p_video_id text) RETURNS TABLE(start_seconds numeric, end_seconds numeric, text text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT c.start_seconds, c.end_seconds, c.text
  FROM public.yt_transcript_chunks c
  JOIN public.yt_videos v ON v.video_id = c.video_id
  WHERE c.video_id = p_video_id AND v.kind = 'podcast' AND v.is_available
    AND v.published_at IS NOT NULL AND v.published_at <= pg_catalog.now()
  ORDER BY c.chunk_index
$$;
REVOKE ALL ON FUNCTION public.yt_public_transcript(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.yt_public_transcript(text) TO anon, authenticated, service_role;

CREATE FUNCTION public.yt_public_transcript_episodes() RETURNS TABLE(video_id text, title text, published_at timestamptz, duration_seconds integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT v.video_id, v.title, v.published_at, v.duration_seconds
  FROM public.yt_videos v
  WHERE v.kind = 'podcast' AND v.is_available AND v.published_at IS NOT NULL AND v.published_at <= pg_catalog.now()
    AND EXISTS (SELECT 1 FROM public.yt_transcript_chunks c WHERE c.video_id = v.video_id)
  ORDER BY v.published_at DESC, v.video_id
$$;
REVOKE ALL ON FUNCTION public.yt_public_transcript_episodes() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.yt_public_transcript_episodes() TO anon, authenticated, service_role;