// Lectura de subtítulos temporizados (WebVTT o SRT) y agrupación en bloques.
// Sin dependencias: lo usan la función yt-captions y las pruebas. Solo ordena y limpia
// el texto que trae el archivo; nunca genera texto.

export interface Cue { start: number; end: number; text: string }
export interface CaptionChunk { s: number; e: number; t: string }

export const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
export const CHUNK_SECONDS = 60;
export const CHUNK_MAX_CHARS = 2400;
/** Margen para aceptar que el último subtítulo termine un poco después de la duración registrada. */
export const DURATION_TOLERANCE_SECONDS = 30;

const TIMING = /^\s*((?:\d{1,3}:)?\d{1,2}:\d{2}[.,]\d{1,3})\s+-->\s+((?:\d{1,3}:)?\d{1,2}:\d{2}[.,]\d{1,3})/;

export function parseTimestamp(value: string): number {
  const [clock, frac = "0"] = value.replace(",", ".").split(".");
  const parts = clock.split(":").map(Number);
  const [h, m, s] = parts.length === 3 ? parts : [0, parts[0], parts[1]];
  return h * 3600 + m * 60 + s + Number(`0.${frac}`);
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&nbsp;": " ", "&quot;": '"', "&#39;": "'", "&lrm;": "", "&rlm;": "" };

export function cleanCueLine(line: string): string {
  return line
    .replace(/<[^>]*>/g, "")
    .replace(/\{\\[^}]*\}/g, "")
    .replace(/&(?:amp|lt|gt|nbsp|quot|lrm|rlm|#39);/g, (m) => ENTITIES[m] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

/** Identifica el video por el nombre del archivo: «<id>.vtt», «<id>.es.srt», «<id> título.vtt». */
export function videoIdFromFileName(name: string): string | null {
  const base = name.split(/[\\/]/).pop() ?? "";
  const m = base.match(/^([A-Za-z0-9_-]{11})(?=[.\s\[(]|$)/) ?? base.match(/\[([A-Za-z0-9_-]{11})\]/);
  return m ? m[1] : null;
}

/**
 * Lee VTT o SRT. Cada línea de texto se conserva una vez: los subtítulos automáticos
 * de YouTube repiten la línea anterior en cada bloque y esa repetición exacta se omite.
 */
export function parseCaptions(content: string): Cue[] {
  const lines = content.replace(/^\uFEFF/, "").split(/\r?\n/);
  const cues: Cue[] = [];
  let last = "";
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(TIMING);
    if (!m) continue;
    const start = parseTimestamp(m[1]);
    const end = parseTimestamp(m[2]);
    // YouTube escribe líneas con un solo espacio dentro del bloque: solo la línea vacía lo cierra.
    const text: string[] = [];
    while (i + 1 < lines.length && lines[i + 1] !== "" && !TIMING.test(lines[i + 1])) text.push(lines[++i]);
    if (!(end > start)) continue;
    for (const raw of text) {
      const line = cleanCueLine(raw);
      if (!line || line === last) continue;
      cues.push({ start, end, text: line });
      last = line;
    }
  }
  return cues;
}

/** Agrupa en bloques consecutivos, sin solape, de hasta 60 s o 2.400 caracteres. */
export function cuesToChunks(cues: Cue[]): CaptionChunk[] {
  const sorted = [...cues].sort((a, b) => a.start - b.start || a.end - b.end);
  const out: CaptionChunk[] = [];
  let cur: CaptionChunk | null = null;
  for (const c of sorted) {
    if (cur && (c.end - cur.s > CHUNK_SECONDS || cur.t.length + 1 + c.text.length > CHUNK_MAX_CHARS)) { out.push(cur); cur = null; }
    if (!cur) cur = { s: c.start, e: c.end, t: c.text };
    else { cur.e = Math.max(cur.e, c.end); cur.t += ` ${c.text}`; }
  }
  if (cur) out.push(cur);
  return out.map((c) => ({ s: Math.round(c.s * 100) / 100, e: Math.round(c.e * 100) / 100, t: c.t }));
}

export type PreparedCaptions =
  | { ok: true; chunks: CaptionChunk[]; cues: number; words: number }
  | { ok: false; reason: "sin_subtitulos" | "duracion_no_coincide" };

/** Valida que el archivo tenga texto temporizado y que quepa en la duración del video. */
export function prepareCaptions(content: string, durationSeconds: number | null): PreparedCaptions {
  const cues = parseCaptions(content);
  if (!cues.length) return { ok: false, reason: "sin_subtitulos" };
  const lastEnd = cues.reduce((m, c) => Math.max(m, c.end), 0);
  if (durationSeconds && durationSeconds > 0 && lastEnd > durationSeconds + DURATION_TOLERANCE_SECONDS) return { ok: false, reason: "duracion_no_coincide" };
  const chunks = cuesToChunks(cues);
  const words = chunks.reduce((n, c) => n + c.t.split(" ").length, 0);
  return { ok: true, chunks, cues: cues.length, words };
}
