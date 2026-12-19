import index from "@/data/episodeTranscripts.json";

/** Episodios largos públicos con transcripción estática generada (scripts/transcripts). */
export interface TranscriptIndexEntry {
  id: string;
  title: string;
  date: string;
  duration: number | null;
  segments: number;
  words: number;
}
export type TranscriptSegment = [start: number, text: string];

export const TRANSCRIPT_INDEX = index as TranscriptIndexEntry[];
const IDS = new Set(TRANSCRIPT_INDEX.map((e) => e.id));
export const hasTranscript = (videoId: string) => IDS.has(videoId);
export const transcriptUrl = (videoId: string) => `/transcripciones/${videoId}.json`;

export const formatTimestamp = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0"), ss = String(r).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};
export const youtubeAt = (videoId: string, seconds: number) =>
  `https://www.youtube.com/watch?v=${videoId}&t=${Math.max(0, Math.floor(seconds))}s`;

export const foldText = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Solo texto y tiempos; cualquier otra forma se rechaza. */
export const parseTranscript = (data: unknown, videoId: string): TranscriptSegment[] => {
  const d = data as { id?: unknown; segments?: unknown };
  if (!d || d.id !== videoId || !Array.isArray(d.segments)) throw new Error("Transcripción no válida");
  return d.segments.filter(
    (s): s is TranscriptSegment => Array.isArray(s) && typeof s[0] === "number" && typeof s[1] === "string" && s[1].length > 0,
  );
};

export const formatDuration = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min`;
};
export const formatEpisodeDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-VE", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Caracas" });
