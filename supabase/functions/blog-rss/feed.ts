// Reglas puras del RSS del blog: selección, orden y XML. Sin red ni base de datos.
export const SITE = "https://www.vacilateesto.com";
export const FEED_LIMIT = 50;

export type FeedPost = {
  slug: string;
  title: string;
  description: string;
  /** Instante de publicación en ISO 8601. */
  publishedAt: string;
  /** "db" para artículos de la base de datos, "static" para los fijos. */
  origin: "db" | "static";
};

/** Los artículos fijos solo tienen día: se fechan a las 00:00 de Caracas (UTC-4). */
export const staticInstant = (date: string) => `${date}T04:00:00.000Z`;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function cleanText(value: unknown): string {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    // deno-lint-ignore no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n: number) => String(n).padStart(2, "0");

export function rfc822(iso: string): string {
  const d = new Date(iso);
  return `${DAYS[d.getUTCDay()]}, ${pad(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} GMT`;
}

/**
 * Mismo criterio que el listado público: publicados, por día descendente y,
 * en el mismo día, primero los de la base de datos. Descarta futuros,
 * fechas inválidas, slugs no válidos y duplicados (gana el fijo, que es la
 * página que realmente abre esa dirección).
 */
export function selectPosts(posts: FeedPost[], now: Date, limit = FEED_LIMIT): FeedPost[] {
  const seen = new Map<string, FeedPost>();
  for (const p of posts) {
    const time = Date.parse(p.publishedAt);
    if (!SLUG.test(p.slug) || !cleanText(p.title) || Number.isNaN(time) || time > now.getTime()) continue;
    const prev = seen.get(p.slug);
    if (!prev || (prev.origin === "db" && p.origin === "static")) seen.set(p.slug, p);
  }
  return [...seen.values()]
    .sort((a, b) => {
      const day = b.publishedAt.slice(0, 10).localeCompare(a.publishedAt.slice(0, 10));
      if (day) return day;
      if (a.origin !== b.origin) return a.origin === "db" ? -1 : 1;
      return Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || a.slug.localeCompare(b.slug);
    })
    .slice(0, limit);
}

export function buildRss(posts: FeedPost[], selfUrl: string, now: Date): string {
  const items = posts
    .map((p) => {
      const link = `${SITE}/blog/${p.slug}`;
      return `    <item>
      <title>${escapeXml(cleanText(p.title))}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(p.publishedAt)}</pubDate>
      <description>${escapeXml(cleanText(p.description))}</description>
    </item>`;
    })
    .join("\n");
  const lastBuild = posts.length ? posts[0].publishedAt : now.toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Blog de Vacílate Esto</title>
    <link>${SITE}/blog</link>
    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />
    <description>Artículos del blog de Vacílate Esto, marca de entretenimiento y cultura hecha en Venezuela sobre Venezuela y el mundo.</description>
    <language>es-VE</language>
    <lastBuildDate>${rfc822(lastBuild)}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

/** La edición de ocho artículos se libera junta, cuando su HTML está publicado.
 * Evita que Metricool reciba direcciones de páginas que solo existen en preview.
 */
export const EDITORIAL_RELEASE_PATH = "/blog/rutas-de-senderismo-en-caracas-comparadas";
export function hasPublishedEditorialBatch(html: string): boolean {
  const expected = `${SITE}${EDITORIAL_RELEASE_PATH}`;
  return [...html.matchAll(/<link\b[^>]*>/gi)].some(([tag]) =>
    /\brel=["']canonical["']/i.test(tag) &&
    (tag.match(/\bhref=["']([^"']+)["']/i)?.[1] === expected)
  ) && /<h1\b[^>]*>Rutas de senderismo en Caracas, comparadas:/.test(html);
}
