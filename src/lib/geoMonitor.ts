/** Monitor GEO: agregados puros sobre las celdas guardadas. Sin red ni datos ficticios. */
import type { Database } from "@/integrations/supabase/types";
import {
  citationDomain, competitorKey, GEO_PLATFORM_LABELS, GEO_PLATFORMS, isOwnProperty, isScoredQuestion,
  type GeoCitation, type GeoPlatform,
} from "../../supabase/functions/_shared/geoAnalysis";

export * from "../../supabase/functions/_shared/geoAnalysis";

export type GeoCell = Database["public"]["Tables"]["geo_cells"]["Row"];
export type GeoQuestion = Database["public"]["Tables"]["geo_questions"]["Row"];
export type GeoSummaryRow = Database["public"]["Functions"]["geo_monthly_summary"]["Returns"][number];
type AnalysisCell = Pick<GeoCell, "status" | "is_valid" | "brand_mentioned" | "has_order" | "brand_position">;

export const GEO_STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente", collecting: "Recolectando", answered: "Respondida", error: "Error",
};
export const GEO_SOURCE_LABELS: Record<string, string> = { api: "API oficial", interfaz: "Interfaz (pegada a mano)" };

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** "2026-12-01" → "diciembre de 2026", sin depender de la zona horaria del navegador. */
export const geoMonthLabel = (month: string) => {
  const [year, m] = month.split("-");
  return `${MONTHS[Number(m) - 1]} de ${year}`;
};

export const isValidAnswer = (cell: Pick<GeoCell, "status" | "is_valid">) => cell.status === "answered" && cell.is_valid;

/** Separa las celdas que puntúan de las de preguntas retiradas (8 y 9, comedia y humor).
 * Todos los indicadores usan solo `scored`; `excluded` se muestra aparte con su respuesta cruda. */
export function splitScoredCells<T extends Pick<GeoCell, "question_id">>(cells: readonly T[]): { scored: T[]; excluded: T[] } {
  const scored: T[] = [];
  const excluded: T[] = [];
  for (const cell of cells) (isScoredQuestion(cell.question_id) ? scored : excluded).push(cell);
  return { scored, excluded };
}

export type GeoTotals = { cells: number; answered: number; valid: number; mentions: number; ordered: number; first: number; top3: number };
export const EMPTY_TOTALS: GeoTotals = { cells: 0, answered: 0, valid: 0, mentions: 0, ordered: 0, first: 0, top3: 0 };

/** Mismas reglas que geo_monthly_summary: menciones sobre respuestas válidas; posiciones solo cuando hay orden. */
export function summarizeCells(cells: readonly AnalysisCell[]): GeoTotals {
  const t = { ...EMPTY_TOTALS };
  for (const c of cells) {
    t.cells++;
    if (c.status === "answered") t.answered++;
    if (!isValidAnswer(c)) continue;
    t.valid++;
    if (c.brand_mentioned) t.mentions++;
    if (!c.has_order) continue;
    t.ordered++;
    if (c.brand_mentioned && c.brand_position === 1) t.first++;
    if (c.brand_mentioned && c.brand_position !== null && c.brand_position <= 3) t.top3++;
  }
  return t;
}

export const addSummaryRows = (rows: readonly GeoSummaryRow[]): GeoTotals => rows.reduce((t, r) => ({
  cells: t.cells + r.cells, answered: t.answered + r.answered, valid: t.valid + r.valid, mentions: t.mentions + r.mentions,
  ordered: t.ordered + r.ordered, first: t.first + r.first_place, top3: t.top3 + r.top3,
}), { ...EMPTY_TOTALS });

/** Porcentaje con un decimal, o null cuando no hay denominador (nunca se inventa un 0 %). */
export const geoPct = (n: number, d: number) => (d > 0 ? Math.round((n / d) * 1000) / 10 : null);
export const formatPct = (value: number | null) => (value === null ? "Sin datos" : `${value.toLocaleString("es-VE")} %`);

export const cellCitations = (cell: Pick<GeoCell, "citations">): GeoCitation[] =>
  Array.isArray(cell.citations)
    ? (cell.citations as unknown[]).filter((c): c is GeoCitation => !!c && typeof (c as GeoCitation).url === "string" && /^https?:\/\//.test((c as GeoCitation).url))
    : [];
export const cellCompetitors = (cell: Pick<GeoCell, "competitors">): string[] =>
  Array.isArray(cell.competitors) ? (cell.competitors as unknown[]).filter((c): c is string => typeof c === "string" && c.trim() !== "") : [];

export type GeoCompetitor = { name: string; responses: number; platforms: GeoPlatform[] };
/** Podcasts competidores por número de respuestas válidas distintas que los nombran; excluye propiedades propias. */
export function topCompetitors(cells: readonly Pick<GeoCell, "status" | "is_valid" | "competitors" | "platform">[], limit = 10): GeoCompetitor[] {
  const groups = new Map<string, { labels: Map<string, number>; responses: number; platforms: Set<GeoPlatform> }>();
  for (const cell of cells) {
    if (!isValidAnswer(cell)) continue;
    const seen = new Set<string>();
    for (const name of cellCompetitors(cell)) {
      const key = competitorKey(name);
      if (!key || seen.has(key) || isOwnProperty(name)) continue;
      seen.add(key);
      const g = groups.get(key) ?? { labels: new Map(), responses: 0, platforms: new Set() };
      g.responses++;
      g.platforms.add(cell.platform as GeoPlatform);
      g.labels.set(name.trim(), (g.labels.get(name.trim()) ?? 0) + 1);
      groups.set(key, g);
    }
  }
  return [...groups.values()].map((g) => ({
    name: [...g.labels.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"))[0][0],
    responses: g.responses,
    platforms: GEO_PLATFORMS.filter((p) => g.platforms.has(p)),
  })).sort((a, b) => b.responses - a.responses || a.name.localeCompare(b.name, "es")).slice(0, limit);
}

export type GeoSource = { url: string; domain: string; title?: string; responses: number };
/** URL citadas por plataforma, contadas una vez por respuesta. */
export function sourcesByPlatform(cells: readonly Pick<GeoCell, "status" | "citations" | "platform">[]): Record<GeoPlatform, GeoSource[]> {
  const out = Object.fromEntries(GEO_PLATFORMS.map((p) => [p, new Map<string, GeoSource>()])) as Record<GeoPlatform, Map<string, GeoSource>>;
  for (const cell of cells) {
    if (cell.status !== "answered") continue;
    const map = out[cell.platform as GeoPlatform];
    if (!map) continue;
    for (const url of new Set(cellCitations(cell).map((c) => c.url))) {
      const title = cellCitations(cell).find((c) => c.url === url)?.title;
      const prev = map.get(url);
      map.set(url, { url, domain: citationDomain(url), title: prev?.title ?? title, responses: (prev?.responses ?? 0) + 1 });
    }
  }
  return Object.fromEntries(GEO_PLATFORMS.map((p) => [p,
    [...out[p].values()].sort((a, b) => b.responses - a.responses || a.url.localeCompare(b.url)),
  ])) as Record<GeoPlatform, GeoSource[]>;
}

export type GeoFilters = { platform: string; topic: string; status: string; mention: string; source: string; text: string };
export function matchesGeoFilters(cell: GeoCell, question: GeoQuestion | undefined, f: GeoFilters): boolean {
  if (f.platform && cell.platform !== f.platform) return false;
  if (f.topic && question?.topic !== f.topic) return false;
  if (f.status && cell.status !== f.status) return false;
  if (f.source && cell.source !== f.source) return false;
  if (f.mention === "si" && !(isValidAnswer(cell) && cell.brand_mentioned)) return false;
  if (f.mention === "no" && !(isValidAnswer(cell) && !cell.brand_mentioned)) return false;
  if (f.text) {
    const needle = f.text.trim().toLocaleLowerCase("es");
    const hay = `${question?.prompt ?? ""} ${cell.response_text ?? ""} ${cellCompetitors(cell).join(" ")}`.toLocaleLowerCase("es");
    if (needle && !hay.includes(needle)) return false;
  }
  return true;
}

const csvCell = (value: unknown) => {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};
export const GEO_CSV_COLUMNS = ["mes", "pregunta_n", "tema", "pregunta", "plataforma", "estado", "origen", "modelo", "fecha_recoleccion_utc",
  "respuesta_valida", "menciona_marca", "hay_orden", "posicion_marca", "competidores", "citas", "analisis_editado", "notas", "error", "respuesta"] as const;
const yesNo = (v: boolean | null) => (v === null ? "" : v ? "sí" : "no");
/** CSV UTF-8 con BOM de las celdas ya filtradas; describe lo guardado, no lo cambia. */
export function geoCsv(cells: readonly GeoCell[], questions: readonly GeoQuestion[]): string {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const rows = cells.map((c) => {
    const q = byId.get(c.question_id);
    const answered = c.status === "answered";
    return [c.month.slice(0, 7), c.question_id, q?.topic, q?.prompt, GEO_PLATFORM_LABELS[c.platform as GeoPlatform] ?? c.platform,
      GEO_STATUS_LABELS[c.status] ?? c.status, c.source ? GEO_SOURCE_LABELS[c.source] : "", c.model, c.collected_at,
      answered ? yesNo(c.is_valid) : "", answered ? yesNo(c.brand_mentioned) : "", answered ? yesNo(c.has_order) : "", c.brand_position,
      cellCompetitors(c).join(" | "), cellCitations(c).map((x) => x.url).join(" | "), answered ? yesNo(c.analysis_edited) : "",
      c.analysis_notes, c.error_message, c.response_text].map(csvCell).join(",");
  });
  return `\uFEFF${[GEO_CSV_COLUMNS.join(","), ...rows].join("\r\n")}\r\n`;
}
