import { describe, expect, test } from "bun:test";
import { ARCHIVE_TOPICS } from "../src/data/archive";
import { readFileSync, readdirSync } from "node:fs";
import { GUESTS, GUEST_EPISODE_IDS, guestsForEpisode, matchesGuest } from "../src/data/guests";
import { BLOG_SLUG_RE, VIDEO_ID_RE, isPublicRoute } from "../src/lib/routes";
import { episodeJsonLd } from "../src/lib/episodes";
import { mergeOverlappingChunks } from "../scripts/transcripts/overlap.mjs";
import { renderStaticPage } from "../scripts/seo/staticHtml";
import { buildStaticPages, MAX_STATIC_PAGES } from "../scripts/seo/staticPagesPlugin";

const index = JSON.parse(readFileSync("src/data/episodeTranscripts.json", "utf8")) as Array<{ id: string; segments: number }>;
const sitemap = [...readFileSync("public/sitemap.xml", "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

describe("Directorio de invitados", () => {
  test("23 fichas únicas en orden alfabético que cubren los 24 episodios del directorio inicial", () => {
    expect(GUESTS).toHaveLength(23);
    expect(new Set(GUESTS.map((g) => g.slug)).size).toBe(23);
    expect(GUEST_EPISODE_IDS).toHaveLength(24);
    for (const g of GUESTS) {
      expect(BLOG_SLUG_RE.test(g.slug)).toBe(true);
      expect(g.episodes.length).toBeGreaterThan(0);
      for (const e of g.episodes) {
        expect(VIDEO_ID_RE.test(e.videoId)).toBe(true);
        expect(e.title).toContain(g.name); // el título nombra al invitado
      }
    }
    const names = GUESTS.map((g) => g.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "es")));
  });

  test("agrupa repetidos y separa invitados múltiples; los hosts no son invitados", () => {
    const by = (slug: string) => GUESTS.find((g) => g.slug === slug)!;
    expect(by("marjori-haddad").episodes.map((e) => e.videoId)).toEqual(["4ByKGreu8M0", "t34-55VYU5c", "q2Retc1-3WU"]);
    expect(by("ana-maria-simon").episodes).toHaveLength(2);
    expect(guestsForEpisode("8qHl9eDszC4").map((g) => g.slug)).toEqual(["amanda-dudamel", "daniel-roa"]);
    expect(guestsForEpisode("IxsiWyWEpZY").map((g) => g.slug)).toEqual(["luis-gonzalo-perez", "maria-isabel-parraga"]);
    expect(GUESTS.some((g) => /juansofa|jhonsnacks/i.test(g.name))).toBe(false);
    expect(by("los-amigos-invisibles").kind).toBe("agrupacion");
  });

  test("búsqueda sin tildes y rutas públicas en el sitemap", () => {
    expect(GUESTS.filter((g) => matchesGuest(g, "gastronomia")).map((g) => g.slug)).toEqual(["ivanova-decan", "ronald-aristimuno"]);
    expect(GUESTS.filter((g) => matchesGuest(g, "parraga"))).toHaveLength(2);
    expect(GUESTS.filter((g) => matchesGuest(g, ""))).toHaveLength(23);
    for (const p of ["/invitados", "/episodios", ...GUESTS.map((g) => `/invitados/${g.slug}`)]) {
      expect(isPublicRoute(p)).toBe(true);
      expect(sitemap).toContain(`https://www.vacilateesto.com${p}`);
    }
    expect(isPublicRoute("/invitados/No_Valido")).toBe(false);
  });
});

describe("Transcripciones", () => {
  test("quita solo solapes exactos y nunca pierde texto", () => {
    const a = "uno dos tres cuatro cinco seis siete ocho";
    const out = mergeOverlappingChunks([
      { start: 0, end: 60, text: a },
      { start: 50, end: 110, text: "cinco seis siete ocho nueve diez" }, // solape exacto de 4 palabras
      { start: 100, end: 160, text: "Nueve diez once doce trece" }, // no es exacto (mayúscula): se conserva entero
      { start: 150, end: 210, text: "once doce trece" }, // menos de 4 palabras: se conserva
      { start: 200, end: 260, text: "doce trece catorce quince dieciséis" }, // dos palabras iguales: no cuenta como solape
    ]);
    expect(out.map(([, t]) => t)).toEqual([a, "nueve diez", "Nueve diez once doce trece", "once doce trece", "doce trece catorce quince dieciséis"]);
    expect(out[1][0]).toBe(60); // el resto empieza donde terminó el bloque anterior
  });

  test("un bloque ya contenido al final del anterior desaparece sin perder palabras", () => {
    const out = mergeOverlappingChunks([
      { start: 0, end: 60, text: "a b c d e f g h" },
      { start: 50, end: 110, text: "e f g h" },
      { start: 100, end: 160, text: null },
      { start: 150, end: 210, text: "e f g h i j" },
    ]);
    expect(out.map(([, t]) => t).join(" ")).toBe("a b c d e f g h i j");
  });

  test("321 archivos con solo id, tiempos y texto, en orden", () => {
    expect(index).toHaveLength(321);
    const files = readdirSync("public/transcripciones").filter((f) => f.endsWith(".json"));
    expect(files.sort()).toEqual(index.map((e) => `${e.id}.json`).sort());
    for (const e of index) {
      const raw = readFileSync(`public/transcripciones/${e.id}.json`, "utf8");
      const data = JSON.parse(raw);
      expect(Object.keys(data).sort()).toEqual(["id", "segments"]);
      expect(data.id).toBe(e.id);
      expect(data.segments).toHaveLength(e.segments);
      let prev = -1;
      for (const s of data.segments) {
        expect(s).toHaveLength(2);
        expect(typeof s[0] === "number" && typeof s[1] === "string" && s[1].length > 0).toBe(true);
        expect(s[0]).toBeGreaterThanOrEqual(prev);
        prev = s[0];
      }
    }
  });

  test("schema del episodio: transcript solo cuando existe y miga hacia /episodios", () => {
    const ep = { video_id: "dQw4w9WgXcQ", title: "T", description: null, thumbnail_url: null, published_at: null, duration_seconds: null, kind: "podcast" };
    const [plain] = episodeJsonLd(ep)["@graph"] as Array<Record<string, unknown>>;
    expect("transcript" in plain).toBe(false);
    const [video, crumbs] = episodeJsonLd(ep, "hola mundo")["@graph"] as Array<Record<string, any>>;
    expect(video.transcript).toBe("hola mundo");
    expect(crumbs.itemListElement[1].item).toBe("https://www.vacilateesto.com/episodios");
  });
});

describe("HTML inicial estático", () => {
  const template = readFileSync("index.html", "utf8");

  test("index.html no declara la portada como canonical de todas las rutas", () => {
    expect(template.includes('rel="canonical"')).toBe(false);
  });

  test("cada página estática tiene un canonical propio, un JSON-LD y el texto en el HTML", () => {
    const pages = buildStaticPages(process.cwd());
    expect(pages.length).toBe(2 + 23 + 321 + 1 + ARCHIVE_TOPICS.length + 4 + 10 + 40 + 8 + 2 + 1 + 8); // + guía y tres cuentos + biblioteca y sus nueve temas + 40 fichas + 8 formatos + 2 perfiles + Podcast en la Cumbre
    expect(pages.length).toBeLessThanOrEqual(MAX_STATIC_PAGES);
    expect(new Set(pages.map((p) => p.canonical)).size).toBe(pages.length);
    const ep = pages.find((p) => p.path === "/episodios/BCbXYHqvxMY")!;
    const html = renderStaticPage(template, ep);
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    expect(html).toContain('<link rel="canonical" href="https://www.vacilateesto.com/episodios/BCbXYHqvxMY" />');
    expect(html.match(/application\/ld\+json/g)).toHaveLength(1);
    expect(html).toContain("Transcripción automática");
    expect(html).toContain("watch?v=BCbXYHqvxMY&amp;t=0s");
    expect(html).toContain('href="/invitados/jorge-roig"');
    expect(html).toContain("<title>El cine que conocías ya no existe Ft. Jorge Roig | Vacílate Esto</title>");
    expect(html).not.toMatch(/embedding|speaker/i);
    const guest = renderStaticPage(template, pages.find((p) => p.path === "/invitados/marjori-haddad")!);
    // Tres episodios más el enlace de evidencia de un pasaje.
    expect(guest.match(/href="\/episodios\//g)).toHaveLength(4);
  });
});
