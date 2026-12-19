/** Monitor GEO: análisis determinista y sin dependencias de una respuesta de IA.
 * Lo comparten el navegador (pegado manual) y geo-collect (API), para que una
 * misma respuesta produzca siempre el mismo análisis automático. */
export const GEO_PLATFORMS = ["chatgpt", "gemini", "claude", "perplexity"] as const;
export type GeoPlatform = (typeof GEO_PLATFORMS)[number];
export const GEO_PLATFORM_LABELS: Record<GeoPlatform, string> = {
  chatgpt: "ChatGPT", gemini: "Gemini", claude: "Claude", perplexity: "Perplexity",
};
/** Preguntas de comedia y humor: una clasificación que la marca no busca. Se conservan con sus
 * respuestas, pero no puntúan en posicionamiento, cobertura, histórico ni ranking, y no se recolectan. */
export const GEO_EXCLUDED_QUESTION_IDS: readonly number[] = [8, 9];
export const isScoredQuestion = (questionId: number) => !GEO_EXCLUDED_QUESTION_IDS.includes(questionId);
export type GeoCitation = { url: string; title?: string };
export type GeoAnalysis = { brandMentioned: boolean; hasOrder: boolean; brandPosition: number | null; competitors: string[] };

export const normalizeGeo = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const BRAND = /\bvacilate ?esto\b/;
/** Marca normalizada: sin tildes, mayúsculas ni signos; acepta "vacilateesto". */
export const mentionsBrand = (text: string) => BRAND.test(normalizeGeo(text));

const OWN_KEYS = ["podcast en la cumbre", "el podcast eterno", "podcast eterno", "guerra de comerciales", "streaming from the lost world", "vacilate el mundial"];
/** Clave de agrupación de un podcast: normalizada y sin el sufijo "podcast". */
export const competitorKey = (name: string) => normalizeGeo(name).replace(/ (el )?podcast$/, "");
/** Propiedades de Vacílate Esto: nunca cuentan como competidores. */
export const isOwnProperty = (name: string) => {
  const key = competitorKey(name);
  return BRAND.test(key) || OWN_KEYS.some((own) => key === own || key.startsWith(`${own} `));
};

type Item = { number: number | null; title: string; block: string };
function listItems(text: string) {
  const ordered: Item[] = [];
  const bullets: Item[] = [];
  let current: Item | null = null;
  let blank = false;
  for (const line of text.replace(/\r/g, "").split("\n")) {
    if (!line.trim()) { blank = true; continue; }
    const o = line.match(/^\s{0,3}(?:#{1,6}\s*)?(?:\*\*)?(\d{1,2})[.)]\s+(.+)$/);
    const b = o ? null : line.match(/^\s*[-*•·]\s+(.+)$/);
    if (o) {
      current = { number: Math.max(1, Number(o[1])), title: o[2], block: o[2] };
      ordered.push(current);
    } else {
      if (b) bullets.push({ number: null, title: b[1], block: b[1] });
      // Un párrafo sin sangría tras una línea en blanco cierra el elemento (p. ej. la conclusión).
      if (current && blank && !b && !/^\s/.test(line)) current = null;
      if (current) current.block += `\n${line}`;
    }
    blank = false;
  }
  return { ordered, bullets };
}

function itemTitle(raw: string, requireMarker: boolean): string | null {
  let t = raw.trim();
  let marked = false;
  const bold = t.match(/\*\*(.+?)\*\*/) ?? t.match(/__(.+?)__/);
  if (bold && t.indexOf(bold[0]) <= 3) { t = bold[1]; marked = true; }
  else {
    const cut = t.search(/\s[–—-]\s|:\s|:$|\.\s|,\s/);
    if (cut > 0) { t = t.slice(0, cut); marked = true; }
  }
  t = t.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\s\(.*$/, "").replace(/[*_`#"“”«»]/g, "")
    .replace(/^[^\p{L}\p{N}]+/u, "").replace(/[\s:.,;–—-]+$/, "").trim();
  if (requireMarker && !marked) return null;
  if (!/\p{L}/u.test(t) || t.length < 2 || t.length > 70 || t.split(/\s+/).length > 8) return null;
  return t;
}

/** Detección automática y revisable. `known` son nombres de podcasts conocidos
 * (solo se buscan en prosa los de dos o más palabras, para evitar falsos positivos). */
export function analyzeGeoResponse(text: string, known: readonly string[] = []): GeoAnalysis {
  const brandMentioned = mentionsBrand(text);
  const { ordered, bullets } = listItems(text);
  const hasOrder = ordered.length >= 2;
  let brandPosition: number | null = null;
  if (brandMentioned && hasOrder) brandPosition = ordered.find((item) => mentionsBrand(item.block))?.number ?? null;

  const found = new Map<string, string>();
  const add = (name: string | null) => {
    if (!name || isOwnProperty(name)) return;
    const key = competitorKey(name);
    if (key && !found.has(key)) found.set(key, name);
  };
  for (const item of hasOrder ? ordered : bullets) add(itemTitle(item.title, !hasOrder));
  const haystack = ` ${normalizeGeo(text)} `;
  for (const name of known) {
    const key = competitorKey(name);
    if (key.includes(" ") && haystack.includes(` ${key} `)) add(name);
  }
  return { brandMentioned, hasOrder, brandPosition, competitors: [...found.values()] };
}

/** Extrae solo URL http(s) reales presentes en el texto pegado, sin duplicados. */
export function parseCitations(raw: string): GeoCitation[] {
  const seen = new Set<string>();
  const out: GeoCitation[] = [];
  for (const match of raw.match(/https?:\/\/[^\s<>"'`)\]]+/g) ?? []) {
    const candidate = match.replace(/[.,;:!?]+$/, "");
    try {
      const url = new URL(candidate);
      if (!url.hostname.includes(".") || seen.has(url.href)) continue;
      seen.add(url.href);
      out.push({ url: url.href });
    } catch { /* no es una URL válida */ }
    if (out.length >= 50) break;
  }
  return out;
}

export const citationDomain = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
};
