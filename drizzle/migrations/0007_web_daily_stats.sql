CREATE TABLE public.web_daily_stats (
  day date NOT NULL,
  kind text NOT NULL CHECK (kind IN ('view','share')),
  path text NOT NULL CHECK (char_length(path) BETWEEN 1 AND 160),
  landing boolean NOT NULL DEFAULT false,
  channel text NOT NULL CHECK (char_length(channel) BETWEEN 1 AND 20),
  source text NOT NULL CHECK (char_length(source) BETWEEN 1 AND 100),
  campaign text NOT NULL DEFAULT '' CHECK (char_length(campaign) <= 100),
  country text NOT NULL DEFAULT 'ZZ' CHECK (country ~ '^[A-Z]{2}$'),
  bot boolean NOT NULL DEFAULT false,
  count integer NOT NULL DEFAULT 0 CHECK (count >= 0),
  PRIMARY KEY (day, kind, path, landing, channel, source, campaign, country, bot)
);
GRANT SELECT ON public.web_daily_stats TO authenticated;
GRANT ALL ON public.web_daily_stats TO service_role;
ALTER TABLE public.web_daily_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read web daily stats" ON public.web_daily_stats FOR SELECT TO authenticated
  USING ((SELECT public.is_allowed_user()));

CREATE OR REPLACE FUNCTION public.web_stats_record(
  p_kind text, p_path text, p_landing boolean, p_channel text, p_source text,
  p_campaign text, p_country text, p_bot boolean
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  d date := (now() AT TIME ZONE 'America/Caracas')::date;
  v_path text := p_path;
  v_source text := p_source;
  v_campaign text := COALESCE(p_campaign, '');
BEGIN
  IF (SELECT count(*) FROM public.web_daily_stats w WHERE w.day = d) >= 20000 THEN
    v_path := '(otros)'; v_source := '(otros)'; v_campaign := '';
  END IF;
  INSERT INTO public.web_daily_stats AS w (day, kind, path, landing, channel, source, campaign, country, bot, count)
  VALUES (d, p_kind, v_path, COALESCE(p_landing, false), p_channel, v_source, v_campaign, COALESCE(p_country, 'ZZ'), COALESCE(p_bot, false), 1)
  ON CONFLICT (day, kind, path, landing, channel, source, campaign, country, bot)
  DO UPDATE SET count = w.count + 1;
END $$;
REVOKE EXECUTE ON FUNCTION public.web_stats_record(text, text, boolean, text, text, text, text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.web_stats_record(text, text, boolean, text, text, text, text, boolean) TO service_role;

CREATE OR REPLACE FUNCTION public.web_stats_report(p_from date, p_to date) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path TO '' AS $$
DECLARE r jsonb;
BEGIN
  IF NOT COALESCE((SELECT public.is_allowed_user()), false) THEN
    RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
  END IF;
  IF p_from IS NULL OR p_to IS NULL OR p_to < p_from OR p_to - p_from > 366 THEN
    RAISE EXCEPTION 'invalid range' USING ERRCODE = '22023';
  END IF;
  WITH w AS (
    SELECT * FROM public.web_daily_stats s WHERE s.day BETWEEN p_from AND p_to
  ), v AS (
    SELECT * FROM w WHERE kind = 'view' AND NOT bot
  )
  SELECT jsonb_build_object(
    'first_day', (SELECT min(s.day) FROM public.web_daily_stats s),
    'totals', jsonb_build_object(
      'views', COALESCE((SELECT sum(count) FROM v), 0),
      'landings', COALESCE((SELECT sum(count) FROM v WHERE landing), 0),
      'shares', COALESCE((SELECT sum(count) FROM w WHERE kind = 'share' AND NOT bot), 0),
      'bot_views', COALESCE((SELECT sum(count) FROM w WHERE kind = 'view' AND bot), 0)),
    'by_day', COALESCE((SELECT jsonb_agg(x ORDER BY x.day) FROM (
      SELECT day, COALESCE(sum(count) FILTER (WHERE NOT bot), 0) AS views,
             COALESCE(sum(count) FILTER (WHERE NOT bot AND landing), 0) AS landings,
             COALESCE(sum(count) FILTER (WHERE bot), 0) AS bot
      FROM w WHERE kind = 'view' GROUP BY day) x), '[]'::jsonb),
    'sources', COALESCE((SELECT jsonb_agg(x ORDER BY x.landings DESC, x.source) FROM (
      SELECT channel, source, sum(count) AS landings FROM v WHERE landing
      GROUP BY channel, source ORDER BY 3 DESC, 2 LIMIT 80) x), '[]'::jsonb),
    'countries', COALESCE((SELECT jsonb_agg(x ORDER BY x.landings DESC, x.country) FROM (
      SELECT country, sum(count) AS views,
             COALESCE(sum(count) FILTER (WHERE landing), 0) AS landings,
             COALESCE(sum(count) FILTER (WHERE landing AND channel = 'directo'), 0) AS direct_landings
      FROM v GROUP BY country ORDER BY 3 DESC, 1 LIMIT 80) x), '[]'::jsonb),
    'pages', COALESCE((SELECT jsonb_agg(x ORDER BY x.views DESC, x.path) FROM (
      SELECT path, sum(count) AS views, COALESCE(sum(count) FILTER (WHERE landing), 0) AS landings
      FROM v GROUP BY path ORDER BY 2 DESC, 1 LIMIT 50) x), '[]'::jsonb),
    'campaigns', COALESCE((SELECT jsonb_agg(x ORDER BY x.landings DESC, x.campaign) FROM (
      SELECT source, campaign, sum(count) AS landings FROM v WHERE landing AND campaign <> ''
      GROUP BY source, campaign ORDER BY 3 DESC, 2 LIMIT 50) x), '[]'::jsonb),
    'shares', COALESCE((SELECT jsonb_agg(x ORDER BY x.count DESC, x.network, x.path) FROM (
      SELECT source AS network, path, sum(count) AS count FROM w WHERE kind = 'share' AND NOT bot
      GROUP BY source, path ORDER BY 3 DESC, 1, 2 LIMIT 100) x), '[]'::jsonb)
  ) INTO r;
  RETURN r;
END $$;
REVOKE EXECUTE ON FUNCTION public.web_stats_report(date, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.web_stats_report(date, date) TO authenticated, service_role;