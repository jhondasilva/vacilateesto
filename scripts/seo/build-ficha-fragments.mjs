// Fragmentos literales de las fichas de la Biblioteca de Vacílate Esto.
// Lee la especificación (video, inicio y fin del fragmento) y copia el texto tal como está
// en la transcripción: episodios desde public/transcripciones; Shorts con psql (variables PG*),
// del lado del servidor, usando el texto completo solo en memoria. Escribe únicamente el
// fragmento breve, el inicio de su bloque de tiempo, el título y la fecha. No escribe en la base.
//   node scripts/seo/build-ficha-fragments.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SPEC = JSON.parse(readFileSync("scripts/seo/data/fichaFragmentSpec.json", "utf8"));
const OUT = "src/data/fichaFragments.json";
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const MAX_WORDS = 70;
const BLOCK_SECONDS = 50; // duración nominal de un bloque sin siguiente ni duración conocida
const SHORT_OVERLAP = 12; // segundos que un bloque de Short comparte con el siguiente
const LEAD_IN = 2; // el enlace arranca un par de segundos antes del fragmento
const episodes = new Map(JSON.parse(readFileSync("src/data/episodeTranscripts.json", "utf8")).map((e) => [e.id, e]));
const shorts = new Map(JSON.parse(readFileSync("scripts/seo/data/shortsIndex.json", "utf8")).map((s) => [s.id, s]));

const ids = [...new Set(Object.values(SPEC).flat().map(([id]) => id))];
for (const id of ids) if (!VIDEO_ID.test(id)) throw new Error(`id inválido: ${id}`);
const shortIds = ids.filter((id) => !episodes.has(id));
for (const id of shortIds) if (!shorts.has(id)) throw new Error(`${id} no es un episodio con transcripción ni un Short del índice público`);

const shortChunks = new Map();
if (shortIds.length) {
  const sql = `select json_build_object('id',v.video_id,'c',(select json_agg(json_build_array(c.start_seconds,c.text) order by c.chunk_index)
    from yt_transcript_chunks c where c.video_id=v.video_id))
    from yt_videos v where v.kind='short' and v.is_available and v.published_at<=now()
    and v.video_id in (${shortIds.map((i) => `'${i}'`).join(",")})`;
  const raw = execFileSync("psql", ["-At", "-c", sql], { maxBuffer: 1024 * 1024 * 64, encoding: "utf8" });
  for (const line of raw.split("\n").filter(Boolean)) {
    const r = JSON.parse(line);
    shortChunks.set(r.id, (r.c ?? []).map(([t, text]) => [Number(t), String(text ?? "").normalize("NFC")]));
  }
}
const blocksOf = (id) => {
  if (episodes.has(id)) {
    const file = `public/transcripciones/${id}.json`;
    if (!existsSync(file)) throw new Error(`falta ${file}`);
    return JSON.parse(readFileSync(file, "utf8")).segments;
  }
  const c = shortChunks.get(id);
  if (!c) throw new Error(`el Short ${id} no está público y disponible`);
  return c;
};
const out = {};
for (const [slug, list] of Object.entries(SPEC)) {
  out[slug] = list.map(([id, from, to]) => {
    const blocks = blocksOf(id);
    const isEpisode = episodes.has(id);
    const meta = episodes.get(id) ?? shorts.get(id);
    const dur = (isEpisode ? meta.duration : meta.dur) || 0;
    for (let i = 0; i < blocks.length; i++) {
      const [start, text] = blocks[i];
      const a = text.indexOf(from);
      if (a < 0) continue;
      const b = text.indexOf(to, a);
      if (b < 0) continue;
      const x = text.slice(a, b + to.length).trim();
      if (x.split(/\s+/).length > MAX_WORDS) throw new Error(`${slug}/${id}: fragmento de más de ${MAX_WORDS} palabras`);
      if (dur && start >= dur) throw new Error(`${slug}/${id}: tiempo fuera del video`);
      // El bloque de la transcripción es lo comprobado; el segundo dentro del bloque se estima
      // por la posición del texto (los bloques de Shorts se solapan unos segundos con el siguiente).
      const next = blocks[i + 1]?.[0];
      const end = next !== undefined ? next + (isEpisode ? 0 : SHORT_OVERLAP) : dur || start + BLOCK_SECONDS;
      const span = Math.max(1, Math.min(end, dur || end) - start);
      const t = Math.max(Math.floor(start), Math.min(Math.floor(start + (a / text.length) * span) - LEAD_IN, Math.max(Math.floor(start), dur - 1)));
      return { kind: isEpisode ? "episodio" : "short", id, title: meta.title, date: meta.date, block: Math.floor(start), t, x };
    }
    throw new Error(`${slug}/${id}: no se encontró el fragmento literal «${from}»`);
  });
}
writeFileSync(OUT, `${JSON.stringify(out, null, 1)}\n`);
const all = Object.values(out).flat();
console.log(`fichas: ${Object.keys(out).length}; fragmentos: ${all.length} (${all.filter((f) => f.kind === "short").length} de Shorts, ${all.filter((f) => f.kind === "episodio").length} de episodios)`);
