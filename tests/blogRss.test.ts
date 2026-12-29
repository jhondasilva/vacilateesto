import { describe, expect, test } from "bun:test";
import { readFileSync } from "fs";
import { buildRss, cleanText, escapeXml, rfc822, hasPublishedEditorialBatch, EDITORIAL_RELEASE_PATH, selectPosts, staticInstant, type FeedPost } from "../supabase/functions/blog-rss/feed";
import { STATIC_POSTS } from "../supabase/functions/blog-rss/staticPosts";
import { ARTICULOS, ARTICULOS_DATE } from "../src/data/blogArticulos";
import { CUENTOS, VENEZOLANIDAD_DATE } from "../src/data/venezolanidad";

const now = new Date("2026-12-29T15:00:00Z");
const post = (slug: string, publishedAt: string, origin: "db" | "static" = "db"): FeedPost =>
  ({ slug, title: `T ${slug}`, description: "d", publishedAt, origin });

describe("RSS del blog", () => {
  test("la copia de artículos fijos coincide con el listado público", () => {
    const src = readFileSync("src/pages/blog/BlogIndex.tsx", "utf8");
    const block = src.slice(src.indexOf("const POSTS = ["), src.indexOf("const SITE"));
    const re = /slug:\s*"([^"]+)",\s*title:\s*"([^"]+)",\s*excerpt:\s*"([^"]+)",[\s\S]*?date:\s*"([^"]+)"/g;
    const expected = CUENTOS.map((c) => ({ slug: c.slug, title: c.h1, description: c.excerpt, date: VENEZOLANIDAD_DATE }));
    let m: RegExpExecArray | null;
    while ((m = re.exec(block))) expected.push({ slug: m[1], title: m[2], description: m[3], date: m[4] });
    // Cada entrada escrita a mano debe haberse leído (la del .map de cuentos se descuenta).
    expect((block.match(/slug:/g) ?? []).length - 2 + CUENTOS.length).toBe(expected.length);
    expected.push(...ARTICULOS.map((a) => ({ slug: a.slug, title: a.h1, description: a.excerpt, date: ARTICULOS_DATE, requiresSitePublish: true })));
    expect(STATIC_POSTS).toEqual(expected);
  });

  test("anuncia la edición nueva solo cuando el sitio publicado tiene su canonical y su texto", () => {
    expect(hasPublishedEditorialBatch('<link rel="canonical" href="https://www.vacilateesto.com/"><h1>Portada</h1>')).toBe(false);
    expect(hasPublishedEditorialBatch(`<link rel="canonical" href="https://www.vacilateesto.com${EDITORIAL_RELEASE_PATH}"><h1>Rutas de senderismo en Caracas, comparadas: de Sabas Nieves al Naiguatá</h1>`)).toBe(true);
    expect(hasPublishedEditorialBatch(`<link rel="canonical" href="https://www.vacilateesto.com${EDITORIAL_RELEASE_PATH}"><h1>Portada</h1>`)).toBe(false);
    expect(STATIC_POSTS.filter((p) => p.requiresSitePublish)).toHaveLength(8);
  });

  test("excluye futuros y fechas inválidas, y limita a 50", () => {
    const many = Array.from({ length: 60 }, (_, i) => post(`p-${i}`, new Date(now.getTime() - i * 86400000).toISOString()));
    const out = selectPosts([post("futuro", "2026-12-30T00:00:00Z"), post("roto", "nada"), ...many], now);
    expect(out).toHaveLength(50);
    expect(out[0].slug).toBe("p-0");
    expect(out.some((p) => p.slug === "futuro" || p.slug === "roto")).toBe(false);
  });

  test("ordena por día y, en el mismo día, primero la base de datos; sin duplicados", () => {
    const out = selectPosts([
      post("fijo", staticInstant("2026-12-19"), "static"),
      post("bd", "2026-12-19T23:00:00Z"),
      post("fijo", "2026-12-28T00:00:00Z"),
      post("nuevo", "2026-12-28T14:00:00Z"),
    ], now);
    expect(out.map((p) => `${p.slug}:${p.origin}`)).toEqual(["nuevo:db", "bd:db", "fijo:static"]);
  });

  test("fecha RFC 822 y texto limpio y escapado", () => {
    expect(rfc822("2026-12-28T14:00:23.705Z")).toBe("Mon, 28 Dec 2026 14:00:23 GMT");
    expect(escapeXml(cleanText("<b>Tom & Jerry</b>\n \"hola\""))).toBe("Tom &amp; Jerry &quot;hola&quot;");
    const xml = buildRss([post("a-b", "2026-12-28T14:00:23Z")], "https://x/functions/v1/blog-rss", now);
    expect(xml).toContain("<link>https://www.vacilateesto.com/blog/a-b</link>");
    expect(xml).toContain('<guid isPermaLink="true">https://www.vacilateesto.com/blog/a-b</guid>');
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"')).toBe(true);
  });
});
