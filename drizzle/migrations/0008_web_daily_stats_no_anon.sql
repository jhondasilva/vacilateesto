REVOKE ALL ON public.web_daily_stats FROM anon, PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.web_daily_stats FROM authenticated;