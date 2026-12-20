import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { AREAS, FICHAS, fichaBySlug, fichaDescription, fichaFragmentUrl, fichaPath, fichasByArea, fichasByScope, mixedByArea, videoTitle } from "../src/data/fichas";
import { BIBLIOTECA_NAME, COLLECTION_NAME, LIBRARY_THEMES } from "../src/data/biblioteca";
import { EXPLORE_LINKS, YOUTUBE_FORMATS, YOUTUBE_SUPPORT_LISTS } from "../src/data/bibliotecaExtras";
import { findSearchShortcuts } from "../src/lib/searchShortcuts";
import { isPublicRoute } from "../src/lib/routes";
import { buildStaticPages } from "../scripts/seo/staticPagesPlugin";

const read = (f: string) => readFileSync(f, "utf8");
const episodes = new Map((JSON.parse(read("src/data/episodeTranscripts.json")) as { id: string; title: string; date: string; duration: number }[]).map((e) => [e.id, e]));
const shorts = new Map((JSON.parse(read("scripts/seo/data/shortsIndex.json")) as { id: string; title: string; date: string; dur: number }[]).map((s) => [s.id, s]));
const spec = JSON.parse(read("scripts/seo/data/fichaFragmentSpec.json")) as Record<string, [string, string, string][]>;
const app = read("src/App.tsx");

describe("fichas de la Biblioteca de Vacílate Esto", () => {
  it("son 40: 16 de Venezuela y 24 del mundo, con tema y ámbito clasificados por separado", () => {
    expect(FICHAS.length).toBe(40);
    expect([fichasByScope("venezuela").length, fichasByScope("mundo").length]).toEqual([16, 24]);
    const count = (list: typeof FICHAS, key: "kind" | "area") => list.reduce<Record<string, number>>((n, f) => ({ ...n, [f[key]]: (n[f[key]] ?? 0) + 1 }), {});
    expect(count(fichasByScope("venezuela"), "kind")).toEqual({
      Personaje: 2, "Acontecimiento histórico": 2, "Tradición": 2, "Expresión venezolana": 2, "Marca emblemática": 2, "Gastronomía": 2, Viajes: 2, Deportes: 2,
    });
    expect(count(fichasByScope("mundo"), "area")).toEqual({ marketing: 5, "cultura-pop": 5, "historias-y-personajes": 5, gastronomia: 3, viajes: 3, deportes: 3 });
    expect(AREAS.map((a) => a.slug)).toEqual(["historias-y-personajes", "gastronomia", "viajes", "deportes", "marketing", "cultura-pop", "tradiciones-y-expresiones"]);
    expect(AREAS.reduce((n, a) => n + fichasByArea(a.slug).length, 0)).toBe(40);
    // Los 25 slugs anteriores se conservan.
    for (const s of ["jose-gregorio-hernandez", "harina-pan", "anuncios-del-super-bowl", "mrbeast", "universo-25", "reloj-astronomico-de-praga"]) expect(fichaBySlug(s), s).toBeDefined();
    // La vitrina de portada mezcla ámbitos donde el tema tiene los dos.
    for (const a of ["gastronomia", "viajes", "deportes"] as const) expect(new Set(mixedByArea(a).slice(0, 3).map((f) => f.scope)).size).toBe(2);
    const slugs = FICHAS.map((f) => f.slug);
    expect(new Set(slugs).size).toBe(40);
    for (const s of slugs) {
      expect(LIBRARY_THEMES.some((t) => t.slug === s), s).toBe(false);
      expect(isPublicRoute(fichaPath(s)), s).toBe(true);
    }
    expect(new Set(FICHAS.map((f) => f.title)).size).toBe(40);
  });

  it("conserva la colección de la venezolanidad con sus nueve rutas y 623 referencias", () => {
    expect(BIBLIOTECA_NAME).toBe("Biblioteca de Vacílate Esto");
    expect(COLLECTION_NAME).toBe("Biblioteca digital de la venezolanidad");
    expect(LIBRARY_THEMES.length).toBe(9);
    expect(LIBRARY_THEMES.reduce((n, t) => n + t.total, 0)).toBe(623);
  });

  it("cada fragmento es literal, está en su bloque de tiempo y lleva el título y la fecha del video", () => {
    for (const f of FICHAS) {
      expect(f.fragments.length, f.slug).toBe(spec[f.slug].length);
      for (const x of f.fragments) {
        expect(x.x.split(/\s+/).length, f.slug).toBeLessThanOrEqual(70);
        expect(x.t).toBeGreaterThanOrEqual(x.block);
        expect(fichaFragmentUrl(x)).toBe(`https://www.youtube.com/watch?v=${x.id}&t=${x.t}s`);
        expect(videoTitle(x.title).length).toBeGreaterThan(3);
        if (x.kind === "episodio") {
          const meta = episodes.get(x.id)!;
          expect(meta, x.id).toBeDefined();
          expect([x.title, x.date]).toEqual([meta.title, meta.date]);
          expect(x.t).toBeLessThan(meta.duration);
          const segments = (JSON.parse(read(`public/transcripciones/${x.id}.json`)) as { segments: [number, string][] }).segments;
          const i = segments.findIndex(([t]) => Math.floor(t) === x.block);
          expect(i, `${f.slug} ${x.id}`).toBeGreaterThanOrEqual(0);
          expect(segments[i][1].includes(x.x), `${f.slug} ${x.id}`).toBe(true);
          if (segments[i + 1]) expect(x.t).toBeLessThan(segments[i + 1][0]);
        } else {
          const meta = shorts.get(x.id)!;
          expect(meta, x.id).toBeDefined();
          expect([x.title, x.date]).toEqual([meta.title, meta.date]);
          expect(x.t).toBeLessThan(meta.dur);
          // El texto completo de los Shorts no se versiona: se comprueba contra la especificación del generador.
          const [, from, to] = spec[f.slug].find(([id, a]) => id === x.id && x.x.startsWith(a))!;
          expect(x.x.endsWith(to) && x.x.startsWith(from), `${f.slug} ${x.id}`).toBe(true);
        }
      }
    }
  });

  it("cada ficha tiene respuesta, relato, anécdota y enlaces que existen", () => {
    for (const f of FICHAS) {
      expect(f.question).toMatch(/^¿.+\?$/);
      expect(f.answer.length, f.slug).toBeGreaterThan(120);
      expect(f.explanation.length, f.slug).toBeGreaterThanOrEqual(2);
      expect(f.anecdote.length, f.slug).toBeGreaterThan(40);
      expect(fichaDescription(f).length).toBeLessThanOrEqual(158);
      expect(f.related.length, f.slug).toBeGreaterThanOrEqual(3);
      for (const r of f.related) {
        const path = r.href.split(/[?#]/)[0];
        if (r.href.startsWith("https://www.youtube.com/watch?v=")) expect(shorts.has(r.href.slice(-11)), r.href).toBe(true);
        else if (path.startsWith("/biblioteca/")) expect(Boolean(fichaBySlug(path.slice(12))) || LIBRARY_THEMES.some((t) => t.slug === path.slice(12)), r.href).toBe(true);
        else if (path.startsWith("/episodios/")) expect(episodes.has(path.slice(11)), r.href).toBe(true);
        else if (path.startsWith("/temas/")) expect(existsSync(`public/archivo/temas/${path.slice(7)}.json`), r.href).toBe(true);
        else if (path.startsWith("/blog/")) expect(app.includes(`"${path}"`), r.href).toBe(true);
        else expect(path === "/" || isPublicRoute(path), r.href).toBe(true);
      }
    }
  });

  it("no usa contraste «no es X, es Y», voseo, emojis, porcentajes de enfoque ni superlativos de marca", () => {
    for (const f of FICHAS) {
      const text = [f.title, f.question, f.answer, f.entry, ...f.explanation, f.anecdote].join(" ");
      expect(text, f.slug).not.toMatch(/\bno (es|fue|era|son) [^.;:]{1,60}, (es|fue|era|son|sino)\b|\bsino\b/i);
      expect(text, f.slug).not.toMatch(/\b(querés|podés|tenés|mirá|sabés)\b|[\u{1F300}-\u{1FAFF}]|#1|número uno|el mejor podcast|\b40\s?%/iu);
    }
  });

  it("el HTML inicial, el sitemap, llms.txt y el buscador incluyen cada ficha", () => {
    const pages = new Map(buildStaticPages(process.cwd()).map((p) => [p.path, p]));
    const home = pages.get("/biblioteca")!;
    const sitemap = read("public/sitemap.xml");
    const llms = read("public/llms.txt");
    expect(home.bodyHtml).toContain(`<h1>${BIBLIOTECA_NAME}</h1>`);
    for (const a of AREAS) expect(home.bodyHtml).toContain(`<h2>${a.name}</h2>`);
    for (const f of FICHAS) {
      const page = pages.get(fichaPath(f.slug))!;
      expect(page, f.slug).toBeDefined();
      expect(page.canonical).toBe(`https://www.vacilateesto.com${fichaPath(f.slug)}`);
      expect(page.bodyHtml).toContain(`<h1>${f.title.replace(/&/g, "&amp;")}</h1>`);
      expect(page.bodyHtml.match(/<blockquote>/g)!.length).toBe(f.fragments.length);
      expect(page.bodyHtml).toContain(`watch?v=${f.fragments[0].id}&amp;t=${f.fragments[0].t}s`);
      expect(JSON.stringify(page.jsonLd)).toContain('"Clip"');
      expect(home.bodyHtml).toContain(`href="${fichaPath(f.slug)}"`);
      expect(sitemap.match(new RegExp(`<loc>https://www\\.vacilateesto\\.com${fichaPath(f.slug)}</loc>`, "g"))?.length, f.slug).toBe(1);
      expect(llms).toContain(`(${fichaPath(f.slug)})`);
      expect(findSearchShortcuts(f.title).some((s) => s.kind === "ficha" && s.path === fichaPath(f.slug)), f.slug).toBe(true);
    }
    expect(findSearchShortcuts("mrbeast").some((s) => s.path === "/biblioteca/mrbeast")).toBe(true);
    expect(findSearchShortcuts("universo 25").some((s) => s.path === "/biblioteca/universo-25")).toBe(true);
    expect(findSearchShortcuts("guasacaca").some((s) => s.path === "/biblioteca/guasacaca")).toBe(true);
    expect(findSearchShortcuts("salto ángel").some((s) => s.path === "/biblioteca/salto-angel")).toBe(true);
    expect(new Set([...pages.values()].map((p) => p.description)).size).toBe(pages.size);
  });

  it("los accesos de gastronomía, viajes y deportes y los formatos de YouTube llevan a páginas que existen", () => {
    expect(EXPLORE_LINKS.map((g) => g.name)).toEqual(["Gastronomía", "Viajes", "Deportes"]);
    for (const l of EXPLORE_LINKS.flatMap((g) => g.links)) {
      if (l.href.startsWith("/temas/")) expect(existsSync(`public/archivo/temas/${l.href.slice(7)}.json`), l.href).toBe(true);
      else expect(isPublicRoute(l.href), l.href).toBe(true);
    }
    expect(YOUTUBE_FORMATS.map((f) => f.name)).toEqual(["Vacílate Esto Podcast", "Charlas", "Marketing Edition", "Cuentos", "Comiendo", "Metraje", "Podcast en la Cumbre", "Pelotica de Goma", "Vacílate El Mundial", "El Podcast Eterno"]);
    expect(YOUTUBE_SUPPORT_LISTS.map((f) => f.name)).toEqual(["Streaming", "Promos"]);
    const verified = JSON.parse(read("src/data/channelPlaylists.json")) as { title: string; href: string }[];
    for (const f of [...YOUTUBE_FORMATS, ...YOUTUBE_SUPPORT_LISTS]) {
      expect(verified.find((p) => p.title === f.playlistTitle)?.href, f.name).toBe(f.href);
      expect(new URL(f.href).hostname).toBe("www.youtube.com");
      expect(new URL(f.href).searchParams.get("list")).toBeTruthy();
      if (f.siteLink) expect(isPublicRoute(f.siteLink.href), f.name).toBe(true);
    }
    const html = buildStaticPages(process.cwd()).find((p) => p.path === "/biblioteca")!.bodyHtml;
    for (const f of [...YOUTUBE_FORMATS, ...YOUTUBE_SUPPORT_LISTS]) expect(html).toContain(f.href);
    expect(html).toContain('id="explorar-temas"');
    expect(html).toContain('id="explorar-formatos"');
  });
});
