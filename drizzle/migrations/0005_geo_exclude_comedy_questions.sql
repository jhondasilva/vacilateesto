-- Preguntas 8 y 9 (comedia y humor): clasificación no deseada. Se conservan con sus respuestas,
-- pero no puntúan en el histórico ni se abren en meses nuevos. Misma lista que GEO_EXCLUDED_QUESTION_IDS.
CREATE OR REPLACE FUNCTION public.geo_open_month() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m date := public.geo_caracas_month();
  n integer;
BEGIN
  INSERT INTO public.geo_cells (month, question_id, platform)
  SELECT m, q.id, p.platform
  FROM public.geo_questions q
  CROSS JOIN pg_catalog.unnest(ARRAY['chatgpt','gemini','claude','perplexity']) AS p(platform)
  WHERE q.id NOT IN (8, 9)
  ON CONFLICT (month, question_id, platform) DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.geo_open_month() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.geo_open_month() TO service_role;

CREATE OR REPLACE FUNCTION public.geo_monthly_summary()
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
  WHERE c.question_id NOT IN (8, 9)
  GROUP BY c.month, c.platform
  ORDER BY c.month, c.platform
$$;
REVOKE ALL ON FUNCTION public.geo_monthly_summary() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.geo_monthly_summary() TO authenticated, service_role;