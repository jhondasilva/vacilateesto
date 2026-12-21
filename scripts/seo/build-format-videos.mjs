// Videos reales de cada lista oficial del canal, para las páginas de formato.
// Fuente: YouTube Data API (playlistItems.list) con la clave YOUTUBE_API_KEY del entorno; nunca se imprime.
// La pertenencia a un formato sale solo de la lista oficial: jamás del título, el tema o la duración.
// Se cruza con el catálogo propio (psql, solo lectura) para conservar únicamente videos públicos y disponibles.
//   node scripts/seo/build-format-videos.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const KEY = process.env.YOUTUBE_API_KEY;
if (!KEY) throw new Error("Falta YOUTUBE_API_KEY en el entorno");
const OUT = "src/data/formatVideos.json";
const KEEP = 24; // videos más recientes que se guardan por lista
const MAX_PAGES = 80;
const playlists = JSON.parse(readFileSync("src/data/channelPlaylists.json", "utf8"));
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

const catalog = new Map(execFileSync("psql", ["-At", "-F", "\t", "-c",
  "select video_id, kind, coalesce(duration_seconds,0) from yt_videos where is_available and published_at is not null and published_at <= now()"],
  { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n").filter(Boolean).map((l) => { const [id, kind, dur] = l.split("\t"); return [id, { kind, dur: Number(dur) }]; }));

const MEMBERSHIP = "scripts/seo/data/formatMembership.json"; // interno: pertenencia completa, para la cola editorial
const fragmentIds = new Set(Object.values(JSON.parse(readFileSync("src/data/fichaFragments.json", "utf8"))).flat().map((f) => f.id));
const out = {};
const membership = {};
for (const p of playlists) {
  const listId = new URL(p.href).searchParams.get("list");
  const items = [];
  let pageToken = "";
  let complete = false;
  for (let page = 0; page < MAX_PAGES; page++) {
    const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${listId}${pageToken ? `&pageToken=${pageToken}` : ""}&key=${KEY}`;
    const res = await fetch(url);
    if (!res.ok) { console.error(`${p.title}: HTTP ${res.status}`); items.length = 0; break; }
    const data = await res.json();
    for (const it of data.items ?? []) {
      const id = it.contentDetails?.videoId;
      if (VIDEO_ID.test(id ?? "")) items.push({ id, title: it.snippet?.title ?? "", date: it.contentDetails?.videoPublishedAt ?? null });
    }
    pageToken = data.nextPageToken ?? "";
    if (!pageToken) { complete = true; break; }
  }
  const seen = new Set();
  const known = items.filter((v) => catalog.has(v.id) && v.date && !seen.has(v.id) && seen.add(v.id))
    .map((v) => ({ ...v, title: v.title.normalize("NFC"), kind: catalog.get(v.id).kind, dur: catalog.get(v.id).dur }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  membership[p.title] = known.map((v) => v.id);
  // fichaIds: videos de esta lista de los que ya sale un fragmento literal de alguna ficha de la biblioteca.
  out[p.title] = { listId, complete, listed: items.length, total: known.length, fichaIds: known.filter((v) => fragmentIds.has(v.id)).map((v) => v.id), videos: known.slice(0, KEEP) };
  console.log(`${p.title}: ${items.length} en la lista, ${known.length} en el catálogo público${complete ? "" : " (listado incompleto)"}`);
}
writeFileSync(MEMBERSHIP, `${JSON.stringify(membership)}\n`);
writeFileSync(OUT, `${JSON.stringify({ checkedAt: new Date().toISOString().slice(0, 10), source: "YouTube Data API · playlistItems.list", playlists: out }, null, 1)}\n`);
