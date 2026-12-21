/** Monitor GEO v2: agregados, exportación e importación validada. Puro, sin red ni datos ficticios. */
import type { Database } from "@/integrations/supabase/types";
import { citationDomain, GEO_PLATFORM_LABELS, GEO_PLATFORMS, parseCitations, type GeoCitation, type GeoPlatform } from "../../supabase/functions/_shared/geoAnalysis";
import { analyzeGeoV2, isOwnDomainUrl } from "../../supabase/functions/_shared/geoAnalysisV2";

export * from "../../supabase/functions/_shared/geoAnalysisV2";
export { GEO_PLATFORM_LABELS, GEO_PLATFORMS, parseCitations, type GeoCitation, type GeoPlatform };

export type GeoV2Cell = Database["public"]["Tables"]["geo_v2_cells"]["Row"];
export type GeoV2Question = Database["public"]["Tables"]["geo_v2_questions"]["Row"];
export const GEO_V2_QUESTION_COUNT = 50;
export const GEO_V2_CELLS_PER_PERIOD = GEO_V2_QUESTION_COUNT * GEO_PLATFORMS.length;
export const GEO_V2_INTENT_LABELS: Record<string, string> = { informativa: "Informativa", recomendacion: "Pide recomendación" };

type SignalCell = Pick<GeoV2Cell, "status" | "is_valid" | "brand_recommended" | "brand_mentioned" | "domain_cited">;
export const isValidV2 = (c: Pick<GeoV2Cell, "status" | "is_valid">) => c.status === "answered" && c.is_valid;

export type GeoV2Totals = { cells: number; answered: number; valid: number; recommended: number; mentioned: number; cited: number; present: number };
/** Cobertura: respondidas sobre celdas. Cuota: respuestas válidas con cada señal; «present» es cualquiera de las tres. */
export function summarizeV2(cells: readonly SignalCell[]): GeoV2Totals {
  const t: GeoV2Totals = { cells: 0, answered: 0, valid: 0, recommended: 0, mentioned: 0, cited: 0, present: 0 };
  for (const c of cells) {
    t.cells++;
    if (c.status === "answered") t.answered++;
    if (!isValidV2(c)) continue;
    t.valid++;
    if (c.brand_recommended) t.recommended++;
    if (c.brand_mentioned) t.mentioned++;
    if (c.domain_cited) t.cited++;
    if (c.brand_recommended || c.brand_mentioned || c.domain_cited) t.present++;
  }
  return t;
}

export const cellCitationsV2 = (cell: Pick<GeoV2Cell, "citations">): GeoCitation[] =>
  Array.isArray(cell.citations)
    ? (cell.citations as unknown[]).filter((c): c is GeoCitation => !!c && typeof (c as GeoCitation).url === "string" && /^https?:\/\//.test((c as GeoCitation).url))
    : [];

export type SourceShare = { total: number; own: number; ownUrls: { url: string; responses: number }[]; domains: { domain: string; responses: number }[] };
/** Cuota de fuentes: URL citadas (una vez por respuesta) y cuántas son del dominio propio. */
export function sourceShare(cells: readonly Pick<GeoV2Cell, "status" | "citations">[]): SourceShare {
  const own = new Map<string, number>();
  const domains = new Map<string, number>();
  let total = 0;
  let ownCount = 0;
  for (const cell of cells) {
    if (cell.status !== "answered") continue;
    const urls = new Set(cellCitationsV2(cell).map((c) => c.url));
    for (const url of urls) {
      total++;
      if (isOwnDomainUrl(url)) { ownCount++; own.set(url, (own.get(url) ?? 0) + 1); }
    }
    for (const d of new Set([...urls].map(citationDomain).filter(Boolean))) domains.set(d, (domains.get(d) ?? 0) + 1);
  }
  const sorted = <K extends string>(m: Map<string, number>, key: K) =>
    [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k, responses]) => ({ [key]: k, responses }) as Record<K, string> & { responses: number });
  return { total, own: ownCount, ownUrls: sorted(own, "url"), domains: sorted(domains, "domain").slice(0, 15) };
}

/* ---------- CSV: la exportación y la plantilla de importación comparten columnas ---------- */
export const GEO_V2_CSV_COLUMNS = ["periodo", "pregunta_n", "tema", "intencion", "pregunta", "plataforma", "estado", "origen", "modelo",
  "respuesta", "citas", "valida", "recomienda", "menciona", "cita_dominio", "notas"] as const;
const csvCell = (value: unknown) => {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};
const yesNo = (v: boolean | null) => (v === null ? "" : v ? "sí" : "no");
/** CSV UTF-8 con BOM. Las celdas sin respuesta salen con sus columnas vacías: sirve de plantilla para importar. */
export function geoV2Csv(cells: readonly GeoV2Cell[], questions: readonly GeoV2Question[]): string {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const rows = cells.map((c) => {
    const q = byId.get(c.question_id);
    const answered = c.status === "answered";
    return [c.period.slice(0, 7), c.question_id, q?.topic, q?.intent, q?.prompt, c.platform, c.status, c.source ?? "", c.model,
      c.response_text, cellCitationsV2(c).map((x) => x.url).join(" | "), answered ? yesNo(c.is_valid) : "",
      answered ? yesNo(c.brand_recommended) : "", answered ? yesNo(c.brand_mentioned) : "", answered ? yesNo(c.domain_cited) : "",
      c.analysis_notes].map(csvCell).join(",");
  });
  return `\uFEFF${[GEO_V2_CSV_COLUMNS.join(","), ...rows].join("\r\n")}\r\n`;
}

/** Lector de CSV con comillas, comas y saltos de línea dentro de una celda. */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
      else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

export type GeoV2ImportRow = {
  question_id: number; platform: GeoPlatform; source: "api" | "interfaz"; model: string | null; response_text: string;
  citations: GeoCitation[]; is_valid: boolean; brand_recommended: boolean; brand_mentioned: boolean; domain_cited: boolean;
  analysis_edited: boolean; analysis_notes: string | null;
};
export type GeoV2ImportResult = { rows: GeoV2ImportRow[]; errors: { line: number; message: string }[]; skippedEmpty: number };
const PLATFORM_ALIASES: Record<string, GeoPlatform> = Object.fromEntries(
  GEO_PLATFORMS.flatMap((p) => [[p, p], [GEO_PLATFORM_LABELS[p].toLowerCase(), p]]),
) as Record<string, GeoPlatform>;
const parseFlag = (raw: string): boolean | null | "invalid" => {
  const v = raw.trim().toLowerCase();
  if (v === "") return null;
  if (["sí", "si", "true", "1", "x"].includes(v)) return true;
  if (["no", "false", "0"].includes(v)) return false;
  return "invalid";
};

/** Valida un CSV de respuestas antes de enviarlo. Reglas (las mismas que aplica el servidor):
 * periodo igual al abierto, pregunta 1 a 50, plataforma conocida, respuesta de 20 a 60.000 caracteres,
 * hasta 50 citas con URL completas, sin filas repetidas. Las filas sin respuesta se ignoran (plantilla).
 * Las señales en blanco se calculan con la detección automática; si vienen escritas, se respetan. */
export function validateGeoV2Import(csv: string, period: string): GeoV2ImportResult {
  const out: GeoV2ImportResult = { rows: [], errors: [], skippedEmpty: 0 };
  const table = parseCsv(csv);
  if (table.length < 2) { out.errors.push({ line: 1, message: "El archivo no tiene filas." }); return out; }
  const header = table[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => header.indexOf(name);
  for (const required of ["pregunta_n", "plataforma", "respuesta"]) {
    if (col(required) < 0) out.errors.push({ line: 1, message: `Falta la columna «${required}».` });
  }
  if (out.errors.length) return out;
  const get = (r: string[], name: string) => (col(name) >= 0 ? (r[col(name)] ?? "").trim() : "");
  const seen = new Set<string>();
  table.slice(1).forEach((r, i) => {
    const line = i + 2;
    const fail = (message: string) => out.errors.push({ line, message });
    const text = get(r, "respuesta");
    if (!text) { out.skippedEmpty++; return; }
    const rowPeriod = get(r, "periodo");
    if (rowPeriod && rowPeriod !== period.slice(0, 7)) return fail(`El periodo ${rowPeriod} no es el abierto (${period.slice(0, 7)}).`);
    const n = get(r, "pregunta_n");
    const qid = /^\d{1,2}$/.test(n) ? Number(n) : NaN;
    if (!(qid >= 1 && qid <= GEO_V2_QUESTION_COUNT)) return fail("El número de pregunta debe estar entre 1 y 50.");
    const platform = PLATFORM_ALIASES[get(r, "plataforma").toLowerCase()];
    if (!platform) return fail("Plataforma desconocida: usa chatgpt, gemini, claude o perplexity.");
    const key = `${qid}:${platform}`;
    if (seen.has(key)) return fail(`La pregunta ${qid} en ${GEO_PLATFORM_LABELS[platform]} está repetida.`);
    if (text.length < 20 || text.length > 60000) return fail("La respuesta debe tener entre 20 y 60.000 caracteres.");
    const sourceRaw = get(r, "origen").toLowerCase();
    if (sourceRaw && sourceRaw !== "api" && sourceRaw !== "interfaz") return fail("El origen debe ser «api» o «interfaz».");
    const citationsRaw = get(r, "citas");
    const pieces = citationsRaw.split(/[|\s]+/).filter(Boolean);
    if (pieces.some((u) => !/^https?:\/\/[^\s/]+\.[^\s]+$/.test(u))) return fail("Hay citas que no son URL completas (http o https).");
    const citations = parseCitations(pieces.join(" "));
    if (citations.length > 50) return fail("Máximo 50 citas por respuesta.");
    const flags = { valid: parseFlag(get(r, "valida")), rec: parseFlag(get(r, "recomienda")), men: parseFlag(get(r, "menciona")), cit: parseFlag(get(r, "cita_dominio")) };
    if (Object.values(flags).includes("invalid")) return fail("Las columnas de señales aceptan «sí», «no» o vacío.");
    const auto = analyzeGeoV2(text, citations);
    const brand_recommended = flags.rec === null ? auto.brandRecommended : (flags.rec as boolean);
    const brand_mentioned = flags.men === null ? auto.brandMentioned : (flags.men as boolean);
    const domain_cited = flags.cit === null ? auto.domainCited : (flags.cit as boolean);
    seen.add(key);
    out.rows.push({
      question_id: qid, platform, source: sourceRaw === "api" ? "api" : "interfaz", model: get(r, "modelo").slice(0, 120) || null,
      response_text: text, citations, is_valid: flags.valid === null ? true : (flags.valid as boolean),
      brand_recommended, brand_mentioned, domain_cited,
      analysis_edited: brand_recommended !== auto.brandRecommended || brand_mentioned !== auto.brandMentioned || domain_cited !== auto.domainCited,
      analysis_notes: get(r, "notas").slice(0, 2000) || null,
    });
  });
  if (out.rows.length > GEO_V2_CELLS_PER_PERIOD) out.errors.push({ line: 1, message: `Máximo ${GEO_V2_CELLS_PER_PERIOD} respuestas por importación.` });
  if (!out.rows.length && !out.errors.length) out.errors.push({ line: 1, message: "Ninguna fila trae respuesta." });
  return out;
}
