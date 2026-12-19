// Catálogo de YouTube del buscador: solo el canal oficial, solo metadatos.
// - incremental (diaria): lee las páginas más recientes y sigue mientras aparezcan videos desconocidos.
// - reconcile (semanal o manual): recorre todo el historial sin tope y revisa disponibilidad.
// Acceso: administrador verificado o pase de un solo uso del programador.
// Nunca borra filas ni toca transcripciones; las ausencias solo se marcan con la lista completa
// y cada video confirmado uno a uno.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { authorizeYt, serviceClient } from "../_shared/ytAuth.ts";
import {
  availabilityDecision, OFFICIAL_CHANNEL_ID, OFFICIAL_UPLOADS_PLAYLIST, shouldContinueIncremental, toCatalogRow, type CatalogRow,
} from "../_shared/ytCatalog.ts";

const API = "https://www.googleapis.com/youtube/v3";
const MAX_PAGES = 400; // 20.000 videos: tope de seguridad, no de catálogo
const MIN_GAP_MS = 3 * 60_000;

const Body = z.object({
  mode: z.enum(["incremental", "reconcile"]).default("incremental"),
  dryRun: z.boolean().optional(),
  ticket: z.string().uuid().optional(),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

// deno-lint-ignore no-explicit-any
async function yt(path: string, params: Record<string, string>): Promise<any> {
  const key = Deno.env.get("YOUTUBE_API_KEY");
  if (!key) throw new Error("YOUTUBE_API_KEY missing");
  const url = `${API}/${path}?${new URLSearchParams({ ...params, key })}`;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    if (res.ok) return await res.json();
    // Reintento acotado solo ante fallos transitorios; nunca ante cuota o permisos.
    if (attempt < 2 && res.status >= 500) { await new Promise((r) => setTimeout(r, 800 * (attempt + 1))); continue; }
    const detail = await res.json().catch(() => null);
    throw new Error(`${path} HTTP ${res.status}: ${detail?.error?.errors?.[0]?.reason ?? "error"}`);
  }
}

async function loadCatalog(admin: SupabaseClient): Promise<Map<string, boolean>> {
  const map = new Map<string, boolean>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from("yt_videos").select("video_id, is_available").order("video_id").range(from, from + 999);
    if (error) throw error;
    for (const r of data ?? []) map.set(r.video_id, r.is_available);
    if (!data || data.length < 1000) break;
  }
  return map;
}

// deno-lint-ignore no-explicit-any
async function videoDetails(ids: string[], part: string): Promise<any[]> {
  // deno-lint-ignore no-explicit-any
  const out: any[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const j = await yt("videos", { part, id: ids.slice(i, i + 50).join(","), maxResults: "50" });
    out.push(...(j.items ?? []));
  }
  return out;
}

async function sync(admin: SupabaseClient, mode: "incremental" | "reconcile", dryRun: boolean, actor: string) {
  const startedAt = Date.now();
  const channel = await yt("channels", { part: "contentDetails", id: OFFICIAL_CHANNEL_ID });
  const uploads = channel.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (uploads !== OFFICIAL_UPLOADS_PLAYLIST) throw new Error("uploads playlist mismatch");

  const catalog = await loadCatalog(admin);
  const before = catalog.size;

  // 1. Lista de subidas, de la más reciente a la más antigua.
  const listed: string[] = [];
  const listedSet = new Set<string>();
  let pages = 0, pageToken: string | undefined, reportedTotal: number | null = null, listingComplete = false;
  while (pages < MAX_PAGES) {
    const j = await yt("playlistItems", { part: "contentDetails", playlistId: uploads, maxResults: "50", ...(pageToken ? { pageToken } : {}) });
    pages++;
    if (typeof j.pageInfo?.totalResults === "number") reportedTotal = j.pageInfo.totalResults;
    let unknown = 0;
    for (const it of j.items ?? []) {
      const id = it.contentDetails?.videoId;
      if (!id || listedSet.has(id)) continue;
      listedSet.add(id); listed.push(id);
      if (!catalog.has(id)) unknown++;
    }
    pageToken = j.nextPageToken;
    if (!pageToken) { listingComplete = true; break; }
    if (mode === "incremental" && !shouldContinueIncremental(pages, unknown)) break;
  }

  // 2. Metadatos: todo lo listado en la reconciliación; en la diaria, lo listado en esta corrida.
  const details = await videoDetails(listed, "snippet,contentDetails,statistics,status");
  const rows: CatalogRow[] = [];
  const publicIds = new Set<string>();
  let notReady = 0;
  for (const v of details) {
    const row = toCatalogRow(v);
    if (row) { rows.push(row); publicIds.add(row.video_id); } else notReady++;
  }
  const newRows = rows.filter((r) => !catalog.has(r.video_id));

  let inserted = 0, updated = 0;
  const insertedIds: string[] = [];
  if (!dryRun) {
    for (let i = 0; i < rows.length; i += 200) {
      const { data, error } = await admin.rpc("yt_catalog_upsert", { p_rows: rows.slice(i, i + 200) });
      if (error) throw error;
      inserted += data?.inserted ?? 0; updated += data?.updated ?? 0;
      insertedIds.push(...((data?.inserted_ids ?? []) as string[]));
    }
  }

  // 3. Disponibilidad: solo en la reconciliación y solo con la lista completa.
  let markedUnavailable: string[] = [], restored: string[] = [], publicNotListed: string[] = [], availabilityReason = "no_aplica";
  if (mode === "reconcile") {
    const missing = [...catalog].filter(([id, available]) => available && !listedSet.has(id)).map(([id]) => id);
    let confirmedGone: string[] = [];
    if (listingComplete && missing.length) {
      const still = new Set((await videoDetails(missing, "status")).filter((v) => v.status?.privacyStatus === "public").map((v) => v.id as string));
      confirmedGone = missing.filter((id) => !still.has(id));
      // Públicos pero fuera de la lista de subidas del canal: se informan, no se modifican.
      publicNotListed = missing.filter((id) => still.has(id));
    }
    const decision = availabilityDecision({
      listingComplete, listedCount: listed.length, reportedTotal,
      catalogAvailable: [...catalog.values()].filter(Boolean).length, confirmedGone,
    });
    availabilityReason = decision.reason;
    markedUnavailable = decision.mark;
    // Vuelven a estar disponibles los que YouTube lista hoy como públicos y terminados.
    restored = listingComplete ? [...catalog].filter(([id, available]) => !available && publicIds.has(id)).map(([id]) => id) : [];
    if (!dryRun) {
      if (markedUnavailable.length) { const { error } = await admin.rpc("yt_catalog_set_availability", { p_ids: markedUnavailable, p_available: false }); if (error) throw error; }
      if (restored.length) { const { error } = await admin.rpc("yt_catalog_set_availability", { p_ids: restored, p_available: true }); if (error) throw error; }
    }
  }

  const summary = {
    mode, dry_run: dryRun, actor, pages, listed: listed.length, reported_total: reportedTotal, listing_complete: listingComplete,
    catalog_before: before, new_found: newRows.length, inserted, updated, not_ready: notReady,
    new_shorts: newRows.filter((r) => r.kind === "short").length, new_long: newRows.filter((r) => r.kind === "podcast").length,
    marked_unavailable: markedUnavailable.length, restored_available: restored.length, availability: availabilityReason,
    public_not_listed: publicNotListed.length,
    ms: Date.now() - startedAt,
  };
  if (!dryRun) {
    const logs = [
      { video_id: null, status: "catalog_sync", message: `${mode}: ${listed.length} listados, ${inserted} nuevos, ${updated} actualizados`, metadata: summary },
      ...insertedIds.map((id) => ({ video_id: id, status: "catalog_new", message: "Video nuevo en el catálogo", metadata: { mode } })),
      ...markedUnavailable.map((id) => ({ video_id: id, status: "catalog_unavailable", message: "Ya no es público en YouTube (confirmado)", metadata: { mode } })),
      ...restored.map((id) => ({ video_id: id, status: "catalog_restored", message: "Vuelve a ser público en YouTube", metadata: { mode } })),
    ];
    for (let i = 0; i < logs.length; i += 200) await admin.from("yt_ingest_log").insert(logs.slice(i, i + 200));
  }
  return { ...summary, marked_unavailable_ids: markedUnavailable, restored_ids: restored, public_not_listed_ids: publicNotListed };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid body", fields: parsed.error.flatten().fieldErrors }, 400);
  const { mode, ticket } = parsed.data;
  const dryRun = parsed.data.dryRun === true;

  const admin = serviceClient();
  const caller = await authorizeYt(req, admin, ticket, true);
  if (!caller.ok) return json({ error: caller.error }, caller.status);

  const fail = async (e: unknown) => {
    const message = (e instanceof Error ? e.message : String(e)).slice(0, 300);
    console.error("yt-ingest", message);
    if (!dryRun) await admin.from("yt_ingest_log").insert({ video_id: null, status: "error", message: `Sincronización de catálogo (${mode}): ${message}`, metadata: { mode } });
  };

  try {
    if (!dryRun) {
      // Evita corridas duplicadas seguidas (doble clic o reintento del programador).
      const { data: recent } = await admin.from("yt_ingest_log").select("id").in("status", ["catalog_sync", "catalog_sync_started"])
        .gte("created_at", new Date(Date.now() - MIN_GAP_MS).toISOString()).limit(1);
      if (recent?.length) return json({ skipped: true, reason: "sincronización reciente" }, 409);
      await admin.from("yt_ingest_log").insert({ video_id: null, status: "catalog_sync_started", message: `Inicio de sincronización (${mode})`, metadata: { mode, actor: caller.actor } });
    }
    if (caller.scheduled && !dryRun) {
      // deno-lint-ignore no-explicit-any
      (globalThis as any).EdgeRuntime?.waitUntil(sync(admin, mode, dryRun, caller.actor).catch(fail));
      return json({ accepted: true, mode }, 202);
    }
    return json(await sync(admin, mode, dryRun, caller.actor));
  } catch (e) {
    await fail(e);
    return json({ error: "sync failed" }, 500);
  }
});
