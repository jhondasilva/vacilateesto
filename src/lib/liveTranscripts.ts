// Transcripciones públicas que todavía no están en los archivos estáticos del sitio.
// Solo lectura, a través de dos funciones públicas que entregan únicamente tiempos y texto
// de episodios largos públicos y disponibles.
import { supabase } from "@/integrations/supabase/client";
import { mergeOverlappingChunks } from "../../scripts/transcripts/overlap.mjs";
import { isValidVideoId } from "@/lib/episodes";
import { hasTranscript, type TranscriptIndexEntry, type TranscriptSegment } from "@/lib/transcripts";

const PAGE = 1000;
const MAX_PAGES = 10;

export interface LiveChunk { start_seconds: number | string; end_seconds: number | string; text: string | null }
export interface LiveEpisodeRow { video_id: string; title: string; published_at: string | null; duration_seconds: number | null }

/** Convierte los bloques guardados en los mismos segmentos que usan los archivos estáticos. */
export const liveChunksToSegments = (rows: LiveChunk[]): TranscriptSegment[] =>
  mergeOverlappingChunks(rows.map((r) => ({ start: Number(r.start_seconds), end: Number(r.end_seconds), text: r.text }))) as TranscriptSegment[];

/** Episodios con transcripción que aún no están en el archivo estático, del más reciente al más antiguo. */
export const newTranscriptEntries = (rows: LiveEpisodeRow[], inStatic: (id: string) => boolean = hasTranscript): TranscriptIndexEntry[] =>
  rows
    .filter((r) => isValidVideoId(r.video_id) && r.title && r.published_at && !inStatic(r.video_id))
    .map((r) => ({ id: r.video_id, title: r.title, date: r.published_at!, duration: r.duration_seconds ?? null, segments: 0, words: 0 }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));

export async function fetchLiveTranscript(videoId: string): Promise<TranscriptSegment[]> {
  const rows: LiveChunk[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data, error } = await supabase.rpc("yt_public_transcript", { p_video_id: videoId }).range(page * PAGE, page * PAGE + PAGE - 1);
    if (error) throw error;
    rows.push(...((data ?? []) as LiveChunk[]));
    if (!data || data.length < PAGE) break;
  }
  return liveChunksToSegments(rows);
}

export async function fetchNewTranscriptEpisodes(): Promise<TranscriptIndexEntry[]> {
  const rows: LiveEpisodeRow[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data, error } = await supabase.rpc("yt_public_transcript_episodes").range(page * PAGE, page * PAGE + PAGE - 1);
    if (error) throw error;
    rows.push(...((data ?? []) as LiveEpisodeRow[]));
    if (!data || data.length < PAGE) break;
  }
  return newTranscriptEntries(rows);
}
