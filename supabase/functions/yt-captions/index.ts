// Subtítulos del buscador: cobertura, importación administrativa de archivos VTT/SRT
// identificados por id de video y comprobación de acceso público desde el servidor.
// Acceso: administrador verificado; el programador solo puede usar «probe».
// Nunca reemplaza una transcripción existente ni genera texto.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { authorizeYt, serviceClient } from "../_shared/ytAuth.ts";
import { prepareCaptions, VIDEO_ID_RE } from "../_shared/captions.ts";

const MAX_FILES = 25;
const MAX_FILE_CHARS = 1_500_000;
const MAX_BODY_BYTES = 12_000_000;

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status"), pendingLimit: z.number().int().min(0).max(2000).optional() }),
  z.object({
    action: z.literal("import"),
    dryRun: z.boolean().optional(),
    files: z.array(z.object({
      videoId: z.string().regex(VIDEO_ID_RE),
      content: z.string().min(1).max(MAX_FILE_CHARS),
      source: z.enum(["vtt", "srt"]).optional(),
    })).min(1).max(MAX_FILES),
  }),
  z.object({ action: z.literal("probe"), videoId: z.string().regex(VIDEO_ID_RE), ticket: z.string().uuid().optional() }),
]);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function sha256Hex(value: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Una sola petición normal a la página pública del video; si YouTube pide verificación, se detiene. */
async function probePublicCaptions(videoId: string): Promise<{ access: "ok" | "blocked" | "none" | "error"; detail?: string; tracks?: number }> {
  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, { headers: { "Accept-Language": "es" }, signal: AbortSignal.timeout(20_000) });
    if (!res.ok) return { access: res.status === 429 || res.status === 403 ? "blocked" : "error", detail: `HTTP ${res.status}` };
    const html = await res.text();
    const status = html.match(/"playabilityStatus":\{"status":"([A-Z_]+)"/)?.[1];
    if (status && status !== "OK") return { access: "blocked", detail: status };
    const m = html.match(/"captionTracks":(\[.*?\])/);
    if (!m) return { access: "none" };
    const tracks = JSON.parse(m[1]) as { baseUrl: string }[];
    const track = await fetch(tracks[0].baseUrl, { signal: AbortSignal.timeout(20_000) });
    const body = track.ok ? await track.text() : "";
    return body.length > 0 ? { access: "ok", tracks: tracks.length } : { access: "blocked", detail: `pista vacía (HTTP ${track.status})`, tracks: tracks.length };
  } catch (e) {
    return { access: "error", detail: e instanceof Error ? e.name : "error" };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return json({ error: "payload too large" }, 413);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid body", fields: parsed.error.flatten().fieldErrors }, 400);
  const body = parsed.data;

  const admin = serviceClient();
  const caller = await authorizeYt(req, admin, body.action === "probe" ? body.ticket : undefined, body.action === "probe");
  if (!caller.ok) return json({ error: caller.error }, caller.status);

  try {
    if (body.action === "probe") return json(await probePublicCaptions(body.videoId));

    if (body.action === "status") {
      const [{ data: coverage, error: e1 }, { data: pending, error: e2 }] = await Promise.all([
        admin.rpc("yt_transcript_coverage"),
        admin.rpc("yt_pending_transcripts", { p_limit: body.pendingLimit || 1 }),
      ]);
      if (e1 || e2) throw e1 ?? e2;
      return json({ coverage, pending: body.pendingLimit ? pending : [] });
    }

    // import: un resultado por archivo; un archivo con problemas no detiene a los demás.
    const ids = [...new Set(body.files.map((f) => f.videoId))];
    const { data: videos, error: vErr } = await admin.from("yt_videos").select("video_id, duration_seconds, is_available").in("video_id", ids);
    if (vErr) throw vErr;
    const byId = new Map((videos ?? []).map((v) => [v.video_id, v]));
    const seen = new Set<string>();
    const results: { videoId: string; result: string; chunks?: number; words?: number }[] = [];
    for (const file of body.files) {
      const video = byId.get(file.videoId);
      if (seen.has(file.videoId)) { results.push({ videoId: file.videoId, result: "duplicado_en_lote" }); continue; }
      seen.add(file.videoId);
      if (!video) { results.push({ videoId: file.videoId, result: "video_desconocido" }); continue; }
      if (!video.is_available) { results.push({ videoId: file.videoId, result: "no_disponible" }); continue; }
      const prepared = prepareCaptions(file.content, video.duration_seconds);
      if (!prepared.ok) { results.push({ videoId: file.videoId, result: prepared.reason }); continue; }
      if (body.dryRun) {
        const { count } = await admin.from("yt_transcript_chunks").select("id", { count: "exact", head: true }).eq("video_id", file.videoId);
        results.push({ videoId: file.videoId, result: count ? "ya_tiene_transcripcion" : "listo", chunks: prepared.chunks.length, words: prepared.words });
        continue;
      }
      const hash = await sha256Hex(prepared.chunks.map((c) => c.t).join("\n"));
      const { data: outcome, error } = await admin.rpc("yt_import_transcript", {
        p_video_id: file.videoId, p_chunks: prepared.chunks, p_source: file.source ?? "vtt", p_actor: caller.actor, p_hash: hash,
      });
      if (error) { console.error("yt-captions import", file.videoId, error.message); results.push({ videoId: file.videoId, result: "error" }); continue; }
      const result = { imported: "importado", has_transcript: "ya_tiene_transcripcion", unknown_video: "video_desconocido", unavailable: "no_disponible", empty: "sin_subtitulos", invalid: "sin_subtitulos" }[outcome as string] ?? "error";
      results.push({ videoId: file.videoId, result, ...(result === "importado" ? { chunks: prepared.chunks.length, words: prepared.words } : {}) });
    }
    return json({ dryRun: body.dryRun === true, imported: results.filter((r) => r.result === "importado").length, results });
  } catch (e) {
    console.error("yt-captions", e instanceof Error ? e.message : e);
    return json({ error: "request failed" }, 500);
  }
});
