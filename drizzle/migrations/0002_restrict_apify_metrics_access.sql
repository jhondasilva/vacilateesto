DROP POLICY IF EXISTS "Users can delete apify metrics" ON public.apify_metrics;
DROP POLICY IF EXISTS "Users can update apify metrics" ON public.apify_metrics;
DROP POLICY IF EXISTS "Users can insert apify metrics" ON public.apify_metrics;
DROP POLICY IF EXISTS "Users can read apify metrics" ON public.apify_metrics;

REVOKE INSERT, UPDATE, DELETE ON public.apify_metrics FROM authenticated;
REVOKE ALL ON public.apify_metrics FROM anon;
GRANT SELECT ON public.apify_metrics TO authenticated;
GRANT ALL ON public.apify_metrics TO service_role;

CREATE POLICY "Team and Pelotica brand users can read apify metrics"
ON public.apify_metrics
FOR SELECT
TO authenticated
USING (
  public.is_allowed_user()
  OR EXISTS (
    SELECT 1 FROM public.brands b
    WHERE b.slug = 'pelotica-de-goma' AND public.user_has_brand_access(b.id)
  )
);