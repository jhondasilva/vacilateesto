// Índice mínimo de Shorts con texto: id, título, fecha, duración y extractos breves
// con su marca de tiempo. Se genera aquí, del lado del servidor, leyendo con psql
// (variables PG* del entorno) solo Shorts públicos y disponibles. El texto completo
// se usa en memoria para decidir temas y nunca se escribe; tampoco embeddings,
// hablantes ni registros. No escribe en la base.
//   node scripts/seo/build-shorts-index.mjs
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { analyzeShort, compileLexicon } from "./archiveAnalysis.mjs";
import { TOPIC_LEXICON } from "./topicLexicon.mjs";

const OUT = "scripts/seo/data/shortsIndex.json";
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const MAX_SHORTS = 20000;
const SQL = `select json_build_object('id',v.video_id,'title',v.title,'date',v.published_at,'dur',v.duration_seconds,
 'c',(select json_agg(json_build_array(c.start_seconds,c.text) order by c.chunk_index)
      from yt_transcript_chunks c where c.video_id=v.video_id))
 from yt_videos v
 where v.kind='short' and v.is_available and v.published_at is not null and v.published_at<=now()
   and exists(select 1 from yt_transcript_chunks c where c.video_id=v.video_id)
 order by v.published_at desc, v.video_id limit ${MAX_SHORTS}`;

const raw = execFileSync("psql", ["-At", "-c", SQL], { maxBuffer: 1024 * 1024 * 512, encoding: "utf8" });
const topics = compileLexicon(TOPIC_LEXICON);
const index = raw.split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => VIDEO_ID.test(r.id))
  .map((r) => analyzeShort({ id: r.id, title: r.title, date: r.date, dur: r.dur ?? null,
    chunks: (r.c ?? []).filter(([, text]) => text && text.trim()).map(([t, text]) => [Number(t), text.normalize("NFC")]) }, topics))
  .filter((s) => s.lead && s.lead[1]);
writeFileSync(OUT, `[\n${index.map((s) => JSON.stringify(s)).join(",\n")}\n]\n`);
console.log(`shorts con texto: ${index.length}; con al menos un tema: ${index.filter((s) => s.m.length).length}`);
