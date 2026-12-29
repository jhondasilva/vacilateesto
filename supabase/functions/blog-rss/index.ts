// RSS 2.0 público y de solo lectura del blog (para Metricool).
// Lee con la clave anónima: la base de datos solo entrega artículos publicados.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { buildRss, FEED_LIMIT, type FeedPost, selectPosts, staticInstant, SITE, EDITORIAL_RELEASE_PATH, hasPublishedEditorialBatch } from "./feed.ts";
import { STATIC_POSTS } from "./staticPosts.ts";

const XML_HEADERS = {
  ...corsHeaders,
  "Content-Type": "application/rss+xml; charset=utf-8",
  "Cache-Control": "no-cache, max-age=0",
  "X-Content-Type-Options": "nosniff",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET" && req.method !== "HEAD") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { ...corsHeaders, Allow: "GET, HEAD, OPTIONS", "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const now = new Date();
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    auth: { persistSession: false },
  });
  const { data, error } = await supabase
    .from("blog_posts")
    .select("slug,title,description,published_at")
    .eq("status", "published")
    .not("published_at", "is", null)
    .lte("published_at", now.toISOString())
    .order("published_at", { ascending: false })
    .order("slug", { ascending: true })
    .limit(FEED_LIMIT);

  if (error) {
    console.error("blog-rss: lectura fallida", error.code);
    return new Response("Feed temporarily unavailable", {
      status: 503,
      headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8", "Retry-After": "300" },
    });
  }

  // Una sola comprobación pública por consulta; las ocho páginas se publican juntas.
  // Si el sitio aún sirve la portada genérica o falla, el RSS conserva sus artículos anteriores.
  let editorialPublished = false;
  try {
    const response = await fetch(`${SITE}${EDITORIAL_RELEASE_PATH}`, {
      signal: AbortSignal.timeout(5000), headers: { "Cache-Control": "no-cache" },
    });
    if (response.ok) editorialPublished = hasPublishedEditorialBatch(await response.text());
  } catch {
    // Fallo cerrado: jamás anunciar páginas que no podemos comprobar como publicadas.
  }

  const posts: FeedPost[] = [
    ...(data ?? []).map((p) => ({
      slug: p.slug, title: p.title, description: p.description ?? "", publishedAt: p.published_at, origin: "db" as const,
    })),
    ...STATIC_POSTS.filter((p) => !p.requiresSitePublish || editorialPublished).map((p) => ({
      slug: p.slug, title: p.title, description: p.description, publishedAt: staticInstant(p.date), origin: "static" as const,
    })),
  ];

  const selfUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/blog-rss`;
  const xml = buildRss(selectPosts(posts, now), selfUrl, now);
  const body = new TextEncoder().encode(xml);
  return new Response(req.method === "HEAD" ? null : body, {
    status: 200,
    headers: { ...XML_HEADERS, "Content-Length": String(body.byteLength) },
  });
});
