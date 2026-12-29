import { describe, test, expect } from "bun:test";
import { readFileSync } from "node:fs";
import { ARTICULOS, ARTICULOS_DATE, articuloPath, articuloWordCount, articuloLinks, articleBlockText } from "../src/data/blogArticulos";
import { buildStaticPages } from "../scripts/seo/staticPagesPlugin";
import { STATIC_POSTS } from "../supabase/functions/blog-rss/staticPosts";
import { selectPosts, staticInstant } from "../supabase/functions/blog-rss/feed";
import { findSearchShortcuts } from "../src/lib/searchShortcuts";
import { isPublicRoute } from "../src/lib/routes";

const read = (p: string) => readFileSync(p, "utf8");
const shorts = JSON.parse(read("scripts/seo/data/shortsIndex.json"));

describe("Ocho artículos editoriales", () => {
  test("ocho slugs distintos, textos útiles y descripciones propias", () => {
    expect(ARTICULOS).toHaveLength(8);
    expect(new Set(ARTICULOS.map((a) => a.slug)).size).toBe(8);
    for (const a of ARTICULOS) {
      expect(articuloWordCount(a)).toBeGreaterThan(350);
      expect(a.description.length).toBeLessThanOrEqual(160);
      expect(a.fragments.length).toBeGreaterThanOrEqual(2);
      expect(a.sources.length).toBeGreaterThan(0);
      expect(a.related.length).toBeGreaterThan(3);
      expect(a.blocks.map(articleBlockText).join(" ")).not.toMatch(/no es [^.]{1,100}, (?:es|sino)|no somos|Fun Educaitment/i);
      expect(isPublicRoute(articuloPath(a.slug))).toBe(true);
    }
  });

  test("cada fragmento es literal y su segundo apunta al segmento que lo contiene", () => {
    for (const a of ARTICULOS) {
      for (const f of a.fragments) {
        if (f.kind === "episodio") {
          const d = JSON.parse(read(`public/transcripciones/${f.videoId}.json`));
          const segment = d.segments.find(([t]: [number, string]) => Math.floor(t) === f.start);
          expect(segment, `${a.slug} ${f.videoId}:${f.start}`).toBeDefined();
          expect(segment[1]).toContain(f.text);
        } else {
          const d = shorts.find((s: any) => s.id === f.videoId);
          expect(d, f.videoId).toBeDefined();
          expect(d.lead[1]).toContain(f.text);
          expect(Math.floor(d.lead[0])).toBe(f.start);
        }
      }
    }
  });

  test("leyendas: quince cuentos distintos, no presentados como hechos documentados", () => {
    const a = ARTICULOS.find((a) => a.slug === "leyendas-venezolanas-mas-aterradoras")!;
    const list = a.blocks.find((b) => "ul" in b && b.ul.length === 15)!;
    expect("ul" in list && list.ul.length).toBe(15);
    const links = "ul" in list ? list.ul.flat().filter((i) => typeof i === "object" && "href" in i).map((i: any) => i.href) : [];
    expect(new Set(links).size).toBe(15);
    expect(a.blocks.map(articleBlockText).join(" ")).toContain("no damos fe de ninguna aparición");
    expect(a.external.length).toBe(3);
  });

  test("precios separan operadores, moneda sin confirmar, guías y expedición de grabación", () => {
    const r = ARTICULOS.find((a) => a.slug === "cuanto-cuesta-subir-el-roraima")!;
    const b = ARTICULOS.find((a) => a.slug === "cuanto-cuesta-subir-el-pico-bolivar")!;
    expect(r.blocks.map(articleBlockText).join(" ")).toContain("650 y 850 dólares estadounidenses");
    expect(r.external.find((e) => e.label.includes("Furia"))!.note).toContain("moneda");
    expect(b.external.filter((e) => e.note.includes("no operador"))).toHaveLength(2);
    expect(b.blocks.map(articleBlockText).join(" ")).toContain("sus costos no los publicamos");
  });

  test("páginas enlazadas, HTML inicial propio, sitemap y buscador", () => {
    const pages = buildStaticPages(process.cwd());
    const sitemap = read("public/sitemap.xml");
    const app = read("src/App.tsx");
    expect(app.indexOf("ARTICULOS.map")).toBeLessThan(app.indexOf('path="/blog/:slug"'));
    expect(read("src/pages/blog/BlogIndex.tsx")).toContain("...ARTICULOS.map");
    for (const a of ARTICULOS) {
      const page = pages.find((p) => p.path === articuloPath(a.slug))!;
      expect(page).toBeDefined();
      expect(page.canonical).toBe(`https://www.vacilateesto.com${articuloPath(a.slug)}`);
      expect(page.bodyHtml).toContain(a.h1.replace(/&/g, "&amp;"));
      expect(page.bodyHtml).toContain("Lo que se dijo, tal cual");
      for (const f of a.fragments) expect(page.bodyHtml).toContain(`watch?v=${f.videoId}&amp;t=${f.start}s`);
      expect(sitemap.split(`<loc>https://www.vacilateesto.com${articuloPath(a.slug)}</loc>`)).toHaveLength(2);
      expect(findSearchShortcuts(a.h1).map((s) => s.path)).toContain(articuloPath(a.slug));
      for (const href of articuloLinks(a).filter((h) => h.startsWith("/"))) expect(isPublicRoute(href.split(/[?#]/)[0])).toBe(true);
    }
  });

  test("la copia RSS contiene los ocho y entran en los 50 recientes al publicar", () => {
    const posts = STATIC_POSTS.map((p) => ({ slug: p.slug, title: p.title, description: p.description, publishedAt: staticInstant(p.date), origin: "static" as const }));
    const selected = selectPosts(posts, new Date("2026-12-30T00:00:00Z"));
    for (const a of ARTICULOS) {
      const p = selected.find((p) => p.slug === a.slug)!;
      expect(p.title).toBe(a.h1);
      expect(p.description).toBe(a.excerpt);
      expect(p.publishedAt.slice(0, 10)).toBe(ARTICULOS_DATE);
    }
  });
});
