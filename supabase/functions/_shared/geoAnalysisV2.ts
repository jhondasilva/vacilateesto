/** Monitor GEO v2: tres señales separadas y revisables sobre una respuesta de IA.
 * - mención: la respuesta nombra a Vacílate Esto.
 * - recomendación: la respuesta la propone como opción para ver, escuchar o seguir.
 * - cita del dominio: alguna fuente o enlace apunta a un dominio propio.
 * Módulo puro y sin dependencias: lo usan el navegador (pegado e importación) y geo-v2-collect. */
import { mentionsBrand, normalizeGeo, parseCitations, type GeoCitation } from "./geoAnalysis.ts";

export const GEO_V2_OWN_DOMAINS = ["vacilateesto.com", "vacilateelmundial.com"] as const;
export const GEO_V2_TOPICS = [
  "Venezolanidad", "Entretenimiento y creadores venezolanos", "Marketing", "Cultura pop global",
  "Historia mundial", "Gastronomía", "Viajes", "Deportes",
] as const;
/** Reparto fijo de las 50 preguntas por tema. */
export const GEO_V2_TOPIC_QUOTA: Record<(typeof GEO_V2_TOPICS)[number], number> = {
  "Venezolanidad": 12, "Entretenimiento y creadores venezolanos": 8, "Marketing": 5, "Cultura pop global": 5,
  "Historia mundial": 5, "Gastronomía": 5, "Viajes": 5, "Deportes": 5,
};
export type GeoV2Analysis = { brandMentioned: boolean; brandRecommended: boolean; domainCited: boolean };

export const isOwnDomainUrl = (url: string) => {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return GEO_V2_OWN_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
  } catch { return false; }
};

const LIST_ITEM = /^\s{0,6}(?:#{1,6}\s*)?(?:[-*•·]|\*{0,2}\d{1,2}[.)])\s+(.+)$/;
const SOURCE_HEADING = /^(fuentes|referencias|enlaces|links|sources|citas)\b/;
const RECOMMEND = /\b(recomiend\w*|recomendad\w*|recomendable\w*|recomendacion\w*|sugier\w*|sugerenc\w*|vale la pena|te puede (?:gustar|interesar|servir)|puedes (?:ver|escuchar|seguir|buscar|encontrar|consultar|revisar)|destaca\w*|imperdible\w*|buena opcion|buen punto de partida|echale un ojo|no te pierdas)\b/;
const NEGATED = /\bno (?:lo |la |te |se )?(?:recomiend|sugier)/;

/** La marca aparece como opción propuesta: elemento de una lista de opciones (no de fuentes)
 * o frase con un verbo de recomendación. Heurística determinista; el administrador puede corregirla. */
export function recommendsBrand(text: string): boolean {
  if (!mentionsBrand(text)) return false;
  let inSources = false;
  for (const line of text.replace(/\r/g, "").split("\n")) {
    const plain = normalizeGeo(line);
    if (!plain) continue;
    const item = line.match(LIST_ITEM);
    if (!item) inSources = SOURCE_HEADING.test(plain);
    if (!mentionsBrand(line)) continue;
    if (item && !inSources && !NEGATED.test(plain)) {
      // Cuenta si la marca encabeza el elemento, no si aparece de pasada al final.
      if (mentionsBrand(normalizeGeo(item[1]).slice(0, 60))) return true;
    }
    for (const sentence of line.split(/(?<=[.!?])\s+/)) {
      const s = normalizeGeo(sentence);
      if (mentionsBrand(sentence) && RECOMMEND.test(s) && !NEGATED.test(s)) return true;
    }
  }
  return false;
}

/** Señales automáticas de una respuesta. Las citas incluyen las fuentes de la plataforma y las URL del texto. */
export function analyzeGeoV2(text: string, citations: readonly GeoCitation[] = []): GeoV2Analysis {
  const urls = [...citations.map((c) => c.url), ...parseCitations(text).map((c) => c.url)];
  return { brandMentioned: mentionsBrand(text), brandRecommended: recommendsBrand(text), domainCited: urls.some(isOwnDomainUrl) };
}
