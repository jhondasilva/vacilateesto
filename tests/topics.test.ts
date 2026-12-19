import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { GUESTS, guestsForEpisode } from "../src/data/guests";
import { PASSAGES, TOPICS, passageDate, passagesForTopic, passageTime, passageYoutubeUrl, topicsForEpisode } from "../src/data/topics";
import { ARCHIVE_TOPICS } from "../src/data/archive";
import { isPublicRoute } from "../src/lib/routes";
import { findSearchShortcuts } from "../src/lib/searchShortcuts";
import { buildStaticPages } from "../scripts/seo/staticPagesPlugin";
import { renderStaticPage } from "../scripts/seo/staticHtml";

const index = JSON.parse(readFileSync("src/data/episodeTranscripts.json", "utf8")) as Array<{ id: string; title: string; date: string }>;
const episodes = new Map(index.map((e) => [e.id, e]));
const segments = (id: string) => (JSON.parse(readFileSync(`public/transcripciones/${id}.json`, "utf8")) as { segments: Array<[number, string]> }).segments;
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const text = (id: string, start: number) => fold(segments(id).filter(([s]) => Math.abs(s - start) <= 60).map(([, t]) => t).join(" "));

describe("Temas y pasajes", () => {
  test("cada tema tiene evidencia suficiente, sin páginas vacías ni duplicadas", () => {
    expect(TOPICS[0].slug).toBe("marketing-de-influencia");
    expect(new Set(TOPICS.map((t) => t.slug)).size).toBe(TOPICS.length);
    expect(new Set(PASSAGES.map((p) => p.id)).size).toBe(PASSAGES.length);
    for (const t of TOPICS) {
      expect(passagesForTopic(t.slug).length).toBeGreaterThanOrEqual(3);
      expect(isPublicRoute(`/temas/${t.slug}`)).toBe(true);
    }
    for (const p of PASSAGES) for (const slug of p.topics) expect(TOPICS.some((t) => t.slug === slug)).toBe(true);
  });

  test("cada pasaje apunta a un episodio público con texto cerca de ese minuto", () => {
    for (const p of PASSAGES) {
      expect(episodes.has(p.videoId)).toBe(true);
      expect(segments(p.videoId).some(([s]) => Math.abs(s - p.start) <= 60)).toBe(true);
      expect(passageYoutubeUrl(p)).toBe(`https://www.youtube.com/watch?v=${p.videoId}&t=${p.start}s`);
      // Paráfrasis: sin comillas de cita ni primera persona atribuida.
      expect(p.answer).not.toMatch(/["“”«»]/);
    }
  });

  test("la evidencia confirmada por el editor está en la transcripción", () => {
    expect(text("-srpCJKbbyE", 1150)).toContain("casos exitosos");
    expect(text("zblXFtQqzXA", 1650)).toContain("amplificar la audiencia");
    expect(text("ZhLG0dTSH8Q", 2050)).toContain("falta mucha tecnologia");
    expect(text("HxelSRHUl6M", 550)).toContain("testimonios");
    expect(text("HxelSRHUl6M", 1000)).toContain("noviembre de 1994");
    expect(passagesForTopic("marketing-de-influencia").map((p) => `${p.videoId}@${p.start}`))
      .toEqual(["-srpCJKbbyE@1150", "zblXFtQqzXA@1650", "ZhLG0dTSH8Q@2050"]);
  });

  test("solo los pasajes confirmados nombran a quien habla", () => {
    const named = PASSAGES.filter((p) => p.speaker);
    expect(named.map((p) => p.id)).toEqual(["quintero-guiones", "quintero-bitacora"]);
    const guestNames = GUESTS.map((g) => g.name);
    for (const p of PASSAGES.filter((x) => !x.speaker)) for (const n of guestNames) expect(p.answer).not.toContain(n);
  });

  test("fechas y minutos se formatean sin zona horaria del navegador", () => {
    expect(passageDate("2023-03-16T20:00:00+00:00")).toBe("16 de marzo de 2023");
    expect(passageTime(1150)).toBe("19:10");
    expect(passageTime(4260)).toBe("1:11:00");
  });

  test("episodios e invitados enlazan a sus temas", () => {
    expect(topicsForEpisode("ZhLG0dTSH8Q").map((t) => t.slug)).toEqual(["marketing-de-influencia", "publicidad"]);
    expect(topicsForEpisode("HxelSRHUl6M")).toEqual([]);
    expect(guestsForEpisode("zblXFtQqzXA").map((g) => g.slug)).toEqual(["ronald-aristimuno"]);
  });
});

describe("Accesos directos del buscador", () => {
  const paths = (q: string) => findSearchShortcuts(q).map((s) => s.path);
  test("sinónimos y errores comunes llevan al tema canónico", () => {
    for (const q of ["marketin de influencia", "marketing de influencers", "influenciadores", "Marketing de Influencia", "INFLUENCERS"]) {
      expect(paths(q)).toEqual(["/temas/marketing-de-influencia"]);
    }
    expect(paths("inteligencia artifical")).toEqual(["/temas/inteligencia-artificial"]);
    expect(paths("ia")).toEqual(["/temas/inteligencia-artificial"]);
    expect(paths("gastronomía venezolana")).toEqual(["/temas/gastronomia-venezolana"]);
  });
  test("nombres mal escritos llevan al invitado canónico", () => {
    expect(findSearchShortcuts("Valentina Quinetero")).toEqual([{ kind: "invitado", label: "Valentina Quintero", path: "/invitados/valentina-quintero" }]);
    expect(paths("valentina quintero")).toEqual(["/invitados/valentina-quintero"]);
  });
  test("consultas sin relación no muestran accesos", () => {
    for (const q of ["", "a", "fiat", "pelotica de goma", "viaje", "india"]) expect(paths(q)).toEqual([]);
  });
});

describe("HTML estático y sitemap de temas", () => {
  const pages = buildStaticPages(process.cwd());
  const template = readFileSync("index.html", "utf8");
  test("una página por tema con canonical, schema y evidencia en el HTML inicial", () => {
    const page = pages.find((p) => p.path === "/temas/marketing-de-influencia")!;
    const html = renderStaticPage(template, page);
    expect(html).toContain('<link rel="canonical" href="https://www.vacilateesto.com/temas/marketing-de-influencia" />');
    expect(html.match(/application\/ld\+json/g)).toHaveLength(1);
    expect(html).toContain("watch?v=-srpCJKbbyE&amp;t=1150s");
    expect(html).toContain("El fenómeno de la desinfluencia");
    expect(html).toContain("16 de marzo de 2023");
    expect(html).toContain('href="/invitados/ronald-aristimuno"');
    expect(pages.filter((p) => p.path.startsWith("/temas")).map((p) => p.path)).toEqual(["/temas", ...ARCHIVE_TOPICS.map((t) => `/temas/${t.slug}`)]);
  });
  test("la ficha de Valentina Quintero responde las dos preguntas con minuto", () => {
    const html = renderStaticPage(template, pages.find((p) => p.path === "/invitados/valentina-quintero")!);
    expect(html).toContain("watch?v=HxelSRHUl6M&amp;t=550s");
    expect(html).toContain("watch?v=HxelSRHUl6M&amp;t=1000s");
    expect(html).toContain("noviembre de 1994");
  });
  test("episodios con evidencia enlazan a su tema y el sitemap lista cada tema una vez", () => {
    expect(renderStaticPage(template, pages.find((p) => p.path === "/episodios/-srpCJKbbyE")!)).toContain('href="/temas/marketing-de-influencia"');
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    for (const path of ["/temas", ...ARCHIVE_TOPICS.map((t) => `/temas/${t.slug}`)]) {
      expect(sitemap.split(`<loc>https://www.vacilateesto.com${path}</loc>`)).toHaveLength(2);
    }
  });
});
