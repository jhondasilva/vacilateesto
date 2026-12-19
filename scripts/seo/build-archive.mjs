// Genera el índice temático del archivo a partir de archivos ya versionados:
// transcripciones de episodios largos (public/transcripciones) e índice mínimo de Shorts.
//   node scripts/seo/build-archive.mjs               escribe los archivos
//   node scripts/seo/build-archive.mjs --descubrir   lista términos recurrentes sin tema
// Salidas: public/archivo/episodios/<id>.json, public/archivo/temas/<slug>.json,
// src/data/archiveTopics.json y scripts/seo/data/coverage.json. Sin base ni servicios externos.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { buildArchive, uncoveredTerms } from "./archiveAnalysis.mjs";
import { TOPIC_LEXICON } from "./topicLexicon.mjs";

export function loadInputs(root = ".") {
  const index = JSON.parse(readFileSync(`${root}/src/data/episodeTranscripts.json`, "utf8"));
  const episodes = index.filter((e) => existsSync(`${root}/public/transcripciones/${e.id}.json`)).map((e) => ({
    id: e.id, title: e.title, date: e.date,
    segments: JSON.parse(readFileSync(`${root}/public/transcripciones/${e.id}.json`, "utf8")).segments,
  }));
  const shortsFile = `${root}/scripts/seo/data/shortsIndex.json`;
  const shorts = existsSync(shortsFile) ? JSON.parse(readFileSync(shortsFile, "utf8")) : [];
  return { episodes, shorts, lexicon: TOPIC_LEXICON };
}

/** Archivos que produce el generador, como texto: ruta → contenido. */
export function renderOutputs(result) {
  const files = new Map();
  for (const e of result.episodes.values()) files.set(`public/archivo/episodios/${e.id}.json`, `${JSON.stringify(e)}\n`);
  for (const t of result.topics) files.set(`public/archivo/temas/${t.slug}.json`, `${JSON.stringify(t)}\n`);
  const summary = result.topics.map(({ slug, name, intro, aliases, episodeCount, shortCount, episodeIds }) => ({ slug, name, intro, aliases, episodeCount, shortCount, episodeIds }));
  files.set("src/data/archiveTopics.json", `[\n${summary.map((t) => JSON.stringify(t)).join(",\n")}\n]\n`);
  files.set("scripts/seo/data/coverage.json", `${JSON.stringify(result.coverage, null, 2)}\n`);
  return files;
}

const SITE = "https://www.vacilateesto.com";
const CURATED_SLUGS = ["marketing-de-influencia", "gastronomia-venezolana", "inteligencia-artificial", "publicidad", "turismo-en-venezuela"];
/**
 * Mantiene el bloque de temas del sitemap: una entrada por tema publicado. Conserva
 * la fecha de las entradas que ya la tenían y no inventa fechas para las nuevas.
 */
export function updateSitemap(xml, slugs) {
  const start = xml.indexOf("<!-- Temas");
  const end = xml.indexOf("<!-- Archivo de episodios");
  if (start < 0 || end < start) throw new Error("sitemap.xml: no se encontró el bloque de temas");
  const lastmod = new Map([...xml.slice(start, end).matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]]));
  const entry = (path) => {
    const loc = `${SITE}${path}`;
    return `  <url>\n    <loc>${loc}</loc>\n${lastmod.has(loc) ? `    <lastmod>${lastmod.get(loc)}</lastmod>\n` : ""}    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
  };
  const all = [...new Set([...CURATED_SLUGS, ...slugs])].sort((a, b) => (CURATED_SLUGS.indexOf(a) + 1 || 99) - (CURATED_SLUGS.indexOf(b) + 1 || 99) || a.localeCompare(b));
  return `${xml.slice(0, start)}<!-- Temas del archivo (bloque generado por scripts/seo/build-archive.mjs) -->\n${entry("/temas")}${all.map((s) => entry(`/temas/${s}`)).join("")}  ${xml.slice(end)}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const inputs = loadInputs();
  const result = buildArchive(inputs);
  if (process.argv.includes("--descubrir")) {
    console.log("Términos propios de varios episodios que ningún tema cubre (episodios):");
    console.log(uncoveredTerms(result, TOPIC_LEXICON).join(", "));
  } else {
    const files = renderOutputs(result);
    for (const dir of ["public/archivo/episodios", "public/archivo/temas"]) {
      mkdirSync(dir, { recursive: true });
      for (const f of readdirSync(dir)) if (!files.has(`${dir}/${f}`)) rmSync(`${dir}/${f}`);
    }
    for (const [file, content] of files) writeFileSync(file, content);
    writeFileSync("public/sitemap.xml", updateSitemap(readFileSync("public/sitemap.xml", "utf8"), result.topics.map((t) => t.slug)));
  }
  console.log(JSON.stringify(result.coverage, null, 1));
}
