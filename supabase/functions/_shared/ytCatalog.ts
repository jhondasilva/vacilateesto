// Reglas puras de la sincronización del catálogo de YouTube (canal oficial únicamente).
// Sin dependencias: las usan yt-ingest y las pruebas.

export const OFFICIAL_CHANNEL_ID = "UC070EE8OAX9_drD-InoxTig";
/** La lista de subidas de un canal es su id con el prefijo UU. */
export const OFFICIAL_UPLOADS_PLAYLIST = `UU${OFFICIAL_CHANNEL_ID.slice(2)}`;
export const SHORT_MAX_SECONDS = 180;
/** Páginas (50 videos) que la sincronización diaria siempre revisa y refresca. */
export const INCREMENTAL_MIN_PAGES = 2;

/** Duración ISO 8601 (P1DT2H3M4S) a segundos; 0 si no se reconoce. */
export function isoDurationToSeconds(iso: string | undefined | null): number {
  const m = (iso ?? "").match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (!m) return 0;
  return Number(m[1] ?? 0) * 86400 + Number(m[2] ?? 0) * 3600 + Number(m[3] ?? 0) * 60 + Number(m[4] ?? 0);
}

export const classifyKind = (durationSeconds: number): "podcast" | "short" =>
  durationSeconds > 0 && durationSeconds <= SHORT_MAX_SECONDS ? "short" : "podcast";

export interface CatalogRow {
  video_id: string; title: string; description: string; published_at: string | null;
  duration_seconds: number; thumbnail_url: string | null; kind: "podcast" | "short"; view_count: number;
}

// deno-lint-ignore no-explicit-any
type ApiVideo = any;

/** Fila de catálogo para un video público ya terminado del canal oficial; null en cualquier otro caso. */
export function toCatalogRow(v: ApiVideo): CatalogRow | null {
  if (!v?.id || v.snippet?.channelId !== OFFICIAL_CHANNEL_ID) return null;
  if (v.status?.privacyStatus && v.status.privacyStatus !== "public") return null;
  const live = v.snippet?.liveBroadcastContent;
  if (live === "live" || live === "upcoming") return null;
  const duration = isoDurationToSeconds(v.contentDetails?.duration);
  if (duration <= 0) return null;
  const t = v.snippet?.thumbnails ?? {};
  return {
    video_id: v.id,
    title: v.snippet?.title || "(sin título)",
    description: v.snippet?.description || "",
    published_at: v.snippet?.publishedAt ?? null,
    duration_seconds: duration,
    thumbnail_url: t.maxres?.url || t.high?.url || t.default?.url || null,
    kind: classifyKind(duration),
    view_count: Number.parseInt(v.statistics?.viewCount || "0", 10) || 0,
  };
}

/** La sincronización diaria sigue paginando mientras aparezcan videos desconocidos. */
export const shouldContinueIncremental = (pagesRead: number, unknownInLastPage: number) =>
  pagesRead < INCREMENTAL_MIN_PAGES || unknownInLastPage > 0;

export interface AvailabilityInput {
  /** true solo si se leyeron todas las páginas de la lista sin errores. */
  listingComplete: boolean;
  listedCount: number;
  /** Total que informa YouTube para la lista. */
  reportedTotal: number | null;
  catalogAvailable: number;
  /** Videos disponibles en el catálogo, ausentes de la lista y confirmados uno a uno como no públicos. */
  confirmedGone: string[];
}

/**
 * Decide si se pueden marcar ausencias. Nunca con una lista parcial, ni cuando la lista
 * trae menos videos de los que YouTube informa, ni cuando la ausencia sería masiva.
 */
export function availabilityDecision(i: AvailabilityInput): { mark: string[]; reason: string } {
  if (!i.listingComplete) return { mark: [], reason: "lista_parcial" };
  if (i.listedCount === 0) return { mark: [], reason: "lista_vacia" };
  if (i.reportedTotal !== null && i.listedCount < i.reportedTotal * 0.98) return { mark: [], reason: "lista_incompleta" };
  const cap = Math.max(20, Math.floor(i.catalogAvailable * 0.02));
  if (i.confirmedGone.length > cap) return { mark: [], reason: "ausencia_masiva" };
  return { mark: i.confirmedGone, reason: i.confirmedGone.length ? "confirmadas" : "sin_ausencias" };
}
