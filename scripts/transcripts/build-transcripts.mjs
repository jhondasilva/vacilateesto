// Genera las transcripciones estáticas publicadas en /episodios/:videoId.
//   node scripts/transcripts/build-transcripts.mjs
// Lee con psql (variables PG* del entorno) SOLO episodios largos públicos y
// disponibles, y de cada bloque solo índice, tiempos y texto. Nunca embeddings,
// hablantes, registros, shorts ni videos no disponibles. No escribe en la base.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { mergeOverlappingChunks } from "./overlap.mjs";

const OUT_DIR = "public/transcripciones";
const INDEX_FILE = "src/data/episodeTranscripts.json";
const MAX_EPISODES = 2000; // tope de archivos generados (límite de publicación: 50.000)
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

const SQL = `select json_build_object('id',v.video_id,'title',v.title,'date',v.published_at,'dur',v.duration_seconds,
 'c',(select json_agg(json_build_array(c.start_seconds,c.end_seconds,c.text) order by c.chunk_index)
      from yt_transcript_chunks c where c.video_id=v.video_id))
 from yt_videos v
 where v.kind='podcast' and v.is_available and v.published_at is not null and v.published_at<=now()
   and exists(select 1 from yt_transcript_chunks c where c.video_id=v.video_id)
 order by v.published_at desc, v.video_id limit ${MAX_EPISODES}`;

const raw = execFileSync("psql", ["-At", "-c", SQL], { maxBuffer: 1024 * 1024 * 512, encoding: "utf8" });
const rows = raw.split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => VIDEO_ID.test(r.id));

mkdirSync(OUT_DIR, { recursive: true });
const keep = new Set();
const index = [];
for (const r of rows) {
  const segments = mergeOverlappingChunks(r.c.map(([start, end, text]) => ({ start: Number(start), end: Number(end), text })));
  if (!segments.length) continue;
  const words = segments.reduce((n, [, t]) => n + t.split(" ").length, 0);
  writeFileSync(`${OUT_DIR}/${r.id}.json`, JSON.stringify({ id: r.id, segments }));
  keep.add(`${r.id}.json`);
  index.push({ id: r.id, title: r.title, date: r.date, duration: r.dur ?? null, segments: segments.length, words });
}
// Retira transcripciones de episodios que dejaron de estar públicos o disponibles.
for (const f of readdirSync(OUT_DIR)) if (f.endsWith(".json") && !keep.has(f)) rmSync(`${OUT_DIR}/${f}`);
writeFileSync(INDEX_FILE, JSON.stringify(index, null, 0).replace(/\},\{/g, "},\n{") + "\n");
console.log(`transcripciones: ${index.length} episodios, ${index.reduce((n, e) => n + e.words, 0)} palabras`);
