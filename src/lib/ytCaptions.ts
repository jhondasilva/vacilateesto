// Reglas del importador de subtítulos compartidas con la función yt-captions.
export { videoIdFromFileName, VIDEO_ID_RE } from "../../supabase/functions/_shared/captions";

export const IMPORT_BATCH_FILES = 10;
export const IMPORT_MAX_FILE_BYTES = 1_400_000;

export interface CoverageRow {
  kind: string; total: number; available: number; with_transcript: number; pending: number;
  indexed_without_chunks: number; newest_published: string | null;
}
export interface PendingVideo { video_id: string; title: string; kind: string; published_at: string | null; duration_seconds: number | null }
export interface ImportResult { videoId: string; result: string; chunks?: number; words?: number }

export const RESULT_LABELS: Record<string, string> = {
  listo: "Listo para importar",
  importado: "Importado",
  ya_tiene_transcripcion: "Ya tiene transcripción (no se reemplaza)",
  video_desconocido: "El id no está en el catálogo del canal",
  no_disponible: "Video no disponible",
  sin_subtitulos: "El archivo no tiene subtítulos con tiempos",
  duracion_no_coincide: "Los tiempos superan la duración del video",
  duplicado_en_lote: "Id repetido en el lote",
  sin_id: "El nombre del archivo no empieza con el id del video",
  muy_grande: "Archivo demasiado grande",
  error: "Error al guardar",
};

/** Porcentaje entero de cobertura; null cuando no hay videos disponibles. */
export const coveragePct = (row: Pick<CoverageRow, "available" | "with_transcript">): number | null =>
  row.available > 0 ? Math.floor((row.with_transcript / row.available) * 100) : null;

export function chunkBy<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
