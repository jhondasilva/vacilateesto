import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import {
  LIMITS, analyzeShort, buildArchive, compileLexicon, excerptAround, findBoilerplate, matchTopic, searchable,
} from "../scripts/seo/archiveAnalysis.mjs";
import { loadInputs, renderOutputs, updateSitemap } from "../scripts/seo/build-archive.mjs";
import { TOPIC_LEXICON } from "../scripts/seo/topicLexicon.mjs";
import { ARCHIVE_TOPICS, archiveTopicsForEpisode, passageAnchor, type EpisodeArchive, type TopicArchive } from "../src/data/archive";
import { TOPICS } from "../src/data/topics";
import { GUESTS } from "../src/data/guests";
import { isPublicRoute } from "../src/lib/routes";
import { findSearchShortcuts } from "../src/lib/searchShortcuts";
import { buildStaticPages } from "../scripts/seo/staticPagesPlugin";
import { renderStaticPage } from "../scripts/seo/staticHtml";

const json = <T,>(file: string) => JSON.parse(readFileSync(file, "utf8")) as T;
const index = json<Array<{ id: string; title: string }>>("src/data/episodeTranscripts.json");
const transcript = (id: string) => json<{ segments: Array<[number, string]> }>(`public/transcripciones/${id}.json`).segments.map(([t, x]) => [Math.floor(t), x.normalize("NFC")] as [number, string]);
const episodeFiles = readdirSync("public/archivo/episodios").filter((f) => f.endsWith(".json"));
const episodeData = new Map(episodeFiles.map((f) => { const d = json<EpisodeArchive>(`public/archivo/episodios/${f}`); return [d.id, d]; }));
const topicData = new Map(readdirSync("public/archivo/temas").map((f) => { const d = json<TopicArchive & { episodeIds: string[] }>(`public/archivo/temas/${f}`); return [d.slug, d]; }));
const shorts = json<Array<Record<string, unknown> & { id: string; lead: [number, string]; m: Array<[string, number, number, string]> }>>("scripts/seo/data/shortsIndex.json");
const coverage = json<{ episodes: Record<string, number>; shorts: Record<string, number>; topics: { published: number; lexicon: number; withheld: Array<{ slug: string; episodes: number }> } }>("scripts/seo/data/coverage.json");
const bare = (x: string) => x.replace(/^… /, "").replace(/ …$/, "");
const wordCount = (x: string) => bare(x).split(/\s+/).filter(Boolean).length;
/** Muestra pseudoaleatoria fija, para que la prueba sea repetible. */
const sample = <T,>(items: T[], n: number, seed = 20261219) => {
  let s = seed;
  const next = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  return [...items].map((v) => [next(), v] as const).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, v]) => v);
};

describe("reglas de detección", () => {
  const [publicidad] = compileLexicon(TOPIC_LEXICON.filter((t) => t.slug === "publicidad"));
  const [musica] = compileLexicon(TOPIC_LEXICON.filter((t) => t.slug === "musica"));

  test("un tramo cuenta solo si nombra el tema y otro término distinto", () => {
    expect(matchTopic(publicidad, searchable("La publicidad cambió y cada campaña se mide distinto.")).ok).toBe(true);
    expect(matchTopic(publicidad, searchable("Publicidad, publicidad y más publicidad.")).ok).toBe(false);
    expect(matchTopic(publicidad, searchable("Vimos un anuncio y un comercial en la agencia.")).ok).toBe(false);
  });

  test("anotaciones entre corchetes y fórmulas repetidas no son evidencia", () => {
    expect(matchTopic(musica, searchable("[música] [música] Seguimos con el concierto.")).counts.has("musica")).toBe(false);
    const cuña = "Esta jornada llega gracias a la música y al mejor concierto de la ciudad de siempre.";
    const eps = ["a", "b", "c"].map((id) => ({ id, segments: [[0, `${cuña} Texto propio del episodio ${id}.`]] }));
    const formulas = findBoilerplate(eps);
    expect(formulas.size).toBe(1);
    expect(matchTopic(musica, searchable(cuña, formulas)).score).toBe(0);
  });

  test("los sinónimos de un tema no abren otro tema", () => {
    const owner = new Map<string, string>();
    for (const t of TOPIC_LEXICON) for (const c of t.core) {
      if (c === "hallaca") continue; // plato y costumbre navideña: único término compartido a propósito
      expect(owner.get(c) ?? t.slug).toBe(t.slug);
      owner.set(c, t.slug);
    }
    expect(new Set(TOPIC_LEXICON.map((t) => t.slug)).size).toBe(TOPIC_LEXICON.length);
  });

  test("el extracto es texto literal y marca los cortes", () => {
    const text = "Primera oración sin relación con nada de esto. La publicidad de esa campaña fue la mejor del año para la agencia y todo su equipo creativo. Cierre final.";
    const x = excerptAround(text, [text.indexOf("publicidad")], 8, 20);
    expect(text).toContain(bare(x));
    expect(x).toContain("publicidad");
  });

  test("un short solo entra a un tema con el mismo criterio y un extracto breve", () => {
    const topics = compileLexicon(TOPIC_LEXICON);
    const s = analyzeShort({ id: "aaaaaaaaaaa", title: "Sin título útil", date: "2026-01-01", dur: 40, chunks: [[0, "Hablamos de la arepa y de cómo cambia la receta en cada cocina del país."]] }, topics);
    expect(s.m.map((m) => m[0])).toEqual(["gastronomia-venezolana"]);
    expect(Object.keys(s).sort()).toEqual(["date", "dur", "id", "lead", "m", "title"]);
    expect(analyzeShort({ id: "bbbbbbbbbbb", title: "Otro", date: "2026-01-01", dur: 40, chunks: [[0, "Nada que ver con ningún tema del archivo, solo saludos."]] }, topics).m).toEqual([]);
  });
});

describe("índice generado", () => {
  test("los archivos versionados son exactamente lo que produce el generador", () => {
    const files = renderOutputs(buildArchive(loadInputs()));
    for (const [file, content] of files) expect(readFileSync(file, "utf8") === content ? file : `${file} desactualizado`).toBe(file);
    expect(episodeFiles.length + topicData.size + 2).toBe(files.size);
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    expect(updateSitemap(sitemap, [...topicData.keys()])).toBe(sitemap);
  }, 60_000);

  test("cobertura exacta por tipo", () => {
    expect(coverage.episodes.total).toBe(index.length);
    expect(episodeData.size).toBe(index.length);
    expect(coverage.episodes.withPassages).toBe([...episodeData.values()].filter((e) => e.passages.length).length);
    expect(coverage.episodes.withTopics).toBe([...episodeData.values()].filter((e) => e.topics.length).length);
    expect(coverage.episodes.withQuestions).toBe([...episodeData.values()].filter((e) => e.questions.length).length);
    expect(coverage.shorts.total).toBe(shorts.length);
    expect(coverage.shorts.withExcerpt).toBe(shorts.length);
    expect(coverage.topics.published).toBe(topicData.size);
    expect(coverage.topics.published + coverage.topics.withheld.length).toBe(TOPIC_LEXICON.length);
    // Casi todo el archivo largo queda con pasajes; los que no, son transcripciones mínimas.
    expect(coverage.episodes.withPassages / coverage.episodes.total).toBeGreaterThan(0.97);
    for (const w of coverage.topics.withheld) expect(w.episodes).toBeLessThanOrEqual(LIMITS.topicMinEpisodes);
  });

  test("cada extracto y cada pregunta son texto literal de la transcripción, sin atribuciones", () => {
    for (const [id, data] of episodeData) {
      const segs = transcript(id);
      const all = segs.map(([, x]) => x).join(" ");
      expect(Object.keys(data).sort()).toEqual(["id", "passages", "questions", "related", "topics"]);
      for (const p of data.passages) {
        expect(Object.keys(p).sort()).toEqual(["h", "t", "topic", "x"]);
        const seg = segs.find(([t]) => t === p.t);
        expect(seg ? seg[1].includes(bare(p.x)) : false).toBe(true);
        expect(wordCount(p.x)).toBeLessThanOrEqual(LIMITS.excerptMaxWords);
        expect(p.x.length).toBeGreaterThan(20);
      }
      for (const q of data.questions) {
        expect(Object.keys(q).sort()).toEqual(["a", "q", "t"]);
        expect(q.q.startsWith("¿") && q.q.endsWith("?")).toBe(true);
        expect(all.replace(/\s+/g, " ")).toContain(q.q);
        expect(all).toContain(q.a);
        expect(wordCount(q.a)).toBeGreaterThanOrEqual(18);
      }
    }
  });

  test("titulares, bloques y anclas no se repiten dentro de un episodio", () => {
    for (const data of episodeData.values()) {
      expect(new Set(data.passages.map((p) => p.h)).size).toBe(data.passages.length);
      expect(new Set(data.passages.map((p) => p.t)).size).toBe(data.passages.length);
      expect(new Set(data.passages.map((p) => p.x)).size).toBe(data.passages.length);
      expect(new Set(data.questions.map((q) => q.q)).size).toBe(data.questions.length);
      expect(data.passages.length).toBeLessThanOrEqual(Math.max(LIMITS.episodeMaxTopics, LIMITS.episodeTargetPassages));
      expect(data.questions.length).toBeLessThanOrEqual(LIMITS.episodeMaxQuestions);
    }
  });

  test("temas y episodios se enlazan en ambos sentidos", () => {
    for (const [slug, topic] of topicData) {
      expect(topic.episodeIds.length).toBeGreaterThanOrEqual(LIMITS.topicMinEpisodes);
      expect(topic.episodeIds.length).toBe(topic.episodeCount);
      expect(topic.episodes.length + topic.moreEpisodes.length).toBe(topic.episodeCount);
      for (const e of [...topic.episodes, ...topic.moreEpisodes]) {
        const data = episodeData.get(e.id)!;
        expect(data.topics).toContain(slug);
        expect(data.passages.some((p) => p.topic === slug && p.t === e.t)).toBe(true);
      }
      expect(new Set(topic.episodes.map((e) => e.id)).size).toBe(topic.episodes.length);
      expect(new Set(topic.shorts.map((s) => s.id)).size).toBe(topic.shorts.length);
      for (const r of topic.related) expect(topicData.has(r.slug)).toBe(true);
    }
    for (const [id, data] of episodeData) {
      for (const slug of data.topics) expect(topicData.get(slug)!.episodeIds).toContain(id);
      expect(archiveTopicsForEpisode(id).filter((t) => t.generated).map((t) => t.slug).sort()).toEqual(expect.arrayContaining([...data.topics].sort()));
      for (const r of data.related) {
        expect(r.id).not.toBe(id);
        expect(episodeData.get(r.id)!.related.some((b) => b.id === id)).toBe(true);
      }
    }
  });

  test("el índice de Shorts es mínimo: extractos breves, tiempos y nada técnico", () => {
    expect(shorts.length).toBeGreaterThan(1000);
    const slugs = new Set(TOPIC_LEXICON.map((t) => t.slug));
    for (const s of shorts) {
      expect(Object.keys(s).sort()).toEqual(["date", "dur", "id", "lead", "m", "title"]);
      expect(s.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(wordCount(s.lead[1])).toBeLessThanOrEqual(LIMITS.shortExcerptMaxWords);
      for (const [slug, , t, x] of s.m) {
        expect(slugs.has(slug)).toBe(true);
        expect(Number.isInteger(t) && t >= 0).toBe(true);
        expect(wordCount(x)).toBeLessThanOrEqual(LIMITS.shortExcerptMaxWords);
      }
    }
    expect(JSON.stringify(shorts)).not.toMatch(/embedding|speaker|chunk_index|transcript_hash/);
    for (const topic of topicData.values()) {
      expect(topic.shorts.length).toBeLessThanOrEqual(LIMITS.topicShorts);
      for (const sh of topic.shorts) expect(shorts.find((s) => s.id === sh.id)!.m.some((m) => m[0] === topic.slug && m[3] === sh.x)).toBe(true);
    }
  });
});

describe("temas publicados", () => {
  test("sin duplicados: un slug, un nombre y variantes que llevan a un solo tema", () => {
    expect(new Set(ARCHIVE_TOPICS.map((t) => t.slug)).size).toBe(ARCHIVE_TOPICS.length);
    expect(new Set(ARCHIVE_TOPICS.map((t) => t.name)).size).toBe(ARCHIVE_TOPICS.length);
    expect(new Set(ARCHIVE_TOPICS.map((t) => t.description)).size).toBe(ARCHIVE_TOPICS.length);
    for (const t of TOPICS) expect(ARCHIVE_TOPICS.find((a) => a.slug === t.slug)?.curated).toBe(true); // rutas previas intactas
    for (const t of ARCHIVE_TOPICS) {
      expect(isPublicRoute(`/temas/${t.slug}`)).toBe(true);
      expect(findSearchShortcuts(t.name).map((s) => s.path)).toEqual([`/temas/${t.slug}`]);
    }
    expect(ARCHIVE_TOPICS.length).toBeGreaterThan(TOPICS.length + 15);
  });

  test("el buscador lleva sinónimos al tema canónico", () => {
    const paths = (q: string) => findSearchShortcuts(q).map((s) => s.path);
    expect(paths("influenciadores")).toEqual(["/temas/marketing-de-influencia"]);
    expect(paths("marketing de influencers")).toEqual(["/temas/marketing-de-influencia"]);
    expect(paths("mercadeo")).toEqual(["/temas/marketing-y-estrategia"]);
    expect(paths("vinotinto")).toEqual(["/temas/futbol"]);
    expect(paths("pelotita de goma")).toEqual(["/temas/pelotica-de-goma"]);
    expect(paths("chatgpt")).toEqual(["/temas/inteligencia-artificial"]);
  });
});

describe("HTML inicial del archivo", () => {
  const pages = buildStaticPages(process.cwd());
  const template = readFileSync("index.html", "utf8");
  const html = (path: string) => renderStaticPage(template, pages.find((p) => p.path === path)!);
  const examples = new Set(["-srpCJKbbyE", "zblXFtQqzXA", "ZhLG0dTSH8Q", "HxelSRHUl6M"]);

  test("títulos, descripciones y canonical únicos", () => {
    expect(new Set(pages.map((p) => p.canonical)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
    for (const p of pages) { expect(p.description.length).toBeGreaterThan(40); expect(p.description.length).toBeLessThanOrEqual(240); }
  });

  test("muestra aleatoria de episodios fuera de los ejemplos: pasajes, anclas, enlaces y Clip", () => {
    const picks = sample([...episodeData.values()].filter((e) => !examples.has(e.id) && e.passages.length > 0), 25);
    expect(picks.length).toBe(25);
    for (const data of picks) {
      const page = pages.find((p) => p.path === `/episodios/${data.id}`)!;
      const out = html(page.path);
      expect(out.match(/rel="canonical"/g)).toHaveLength(1);
      expect(out.match(/application\/ld\+json/g)).toHaveLength(1);
      const ld = page.jsonLd as { "@type": string; hasPart: Array<{ "@type": string; startOffset: number; url: string; name: string }> };
      expect(ld["@type"]).toBe("VideoObject");
      expect(ld.hasPart.map((c) => c.startOffset)).toEqual(data.passages.map((p) => p.t));
      for (const p of data.passages) {
        expect(out).toContain(`<h3 id="${passageAnchor(p.t)}">`);
        expect(out).toContain(`href="#${passageAnchor(p.t)}"`);
        expect(out).toContain(`watch?v=${data.id}&amp;t=${p.t}s`);
        expect(out).toContain(p.x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
      }
      for (const slug of data.topics) expect(out).toContain(`href="/temas/${slug}"`);
      for (const r of data.related) expect(out).toContain(`href="/episodios/${r.id}"`);
      expect(out).not.toMatch(/display:\s*none|visibility:\s*hidden|hidden=/);
    }
  });

  test("muestra aleatoria de temas nuevos: extractos, shorts, invitados y regreso al episodio", () => {
    const fresh = [...topicData.values()].filter((t) => !TOPICS.some((c) => c.slug === t.slug));
    for (const topic of sample(fresh, 8, 7)) {
      const page = pages.find((p) => p.path === `/temas/${topic.slug}`)!;
      const out = html(page.path);
      expect(out).toContain(`<link rel="canonical" href="https://www.vacilateesto.com/temas/${topic.slug}" />`);
      for (const e of topic.episodes) expect(out).toContain(`href="/episodios/${e.id}#${passageAnchor(e.t)}"`);
      for (const e of topic.moreEpisodes) expect(out).toContain(`href="/episodios/${e.id}#${passageAnchor(e.t)}"`);
      for (const sh of topic.shorts) expect(out).toContain(`watch?v=${sh.id}&amp;t=${sh.t}s`);
      const ld = page.jsonLd as { mainEntity: { itemListElement: Array<{ item: { "@type": string } }> } };
      expect(ld.mainEntity.itemListElement.length).toBe(topic.episodes.length);
      expect(ld.mainEntity.itemListElement.every((i) => i.item["@type"] === "Clip")).toBe(true);
      for (const g of GUESTS.filter((x) => x.episodes.some((e) => topic.episodeIds.includes(e.videoId)))) {
        expect(out).toContain(`href="/invitados/${g.slug}"`);
        expect(html(`/invitados/${g.slug}`)).toContain(`href="/temas/${topic.slug}"`);
      }
    }
  });

  test("el sitemap lista cada tema una sola vez y ningún archivo de datos", () => {
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    for (const t of ARCHIVE_TOPICS) expect(sitemap.split(`<loc>https://www.vacilateesto.com/temas/${t.slug}</loc>`)).toHaveLength(2);
    expect(sitemap).not.toContain("/archivo/");
    expect(existsSync("public/archivo/episodios")).toBe(true);
  });
});
