/** Accesos directos del buscador: lleva sinónimos y errores comunes al tema o invitado canónico. */
import { GUESTS, guestPath } from "@/data/guests";
import { topicPath } from "@/data/topics";
import { ARCHIVE_TOPICS } from "@/data/archive";
import { EDITORIAL_SHORTCUTS } from "@/data/venezolanidad";
import { ARTICULO_SHORTCUTS } from "@/data/blogArticulos";
import { FICHAS, fichaPath } from "@/data/fichas";

export type SearchShortcut = { kind: "tema" | "invitado" | "guía" | "artículo" | "ficha"; label: string; path: string };
export const SHORTCUT_KIND_LABELS: Record<SearchShortcut["kind"], string> = { tema: "Tema", invitado: "Invitado", "guía": "Guía", "artículo": "Artículo", ficha: "Ficha" };

const fold = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Distancia de edición con corte temprano. */
export function editDistance(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, row[j]);
    }
    if (best > max) return max + 1;
    prev = row;
  }
  return prev[b.length];
}

/** 2: la búsqueda completa es la variante (con tolerancia a errores); 1: la variante aparece dentro de la búsqueda; 0: nada. */
const nearness = (query: string, target: string): 0 | 1 | 2 => {
  if (query === target) return 2;
  // Variantes cortas ("ia") solo por coincidencia exacta.
  if (target.length < 5 || query.length < 5) return 0;
  if (editDistance(query, target, target.length >= 12 ? 2 : 1) <= (target.length >= 12 ? 2 : 1)) return 2;
  return ` ${query} `.includes(` ${target} `) ? 1 : 0;
};
const near = (query: string, target: string) => nearness(query, target) > 0;

/** Palabras de los slugs de fichas que son demasiado generales para llevar a una sola ficha. */
const FICHA_STOPWORDS = new Set(["batalla", "fiestas", "visita", "templos", "comercial", "anuncios", "campanas", "ganar", "story", "volver", "futuro", "nivel", "universo", "teclado", "chicle", "reloj", "astronomico", "echarse", "palos", "harina", "medio", "siete", "caracas", "super", "beisbol", "venezuela", "llego", "mundial", "final", "viaje", "largo", "origen", "apodo", "tienda", "equipaje", "perdido", "heroes", "ensalada", "frito", "pollo", "salto", "angel"]);

export function findSearchShortcuts(rawQuery: string): SearchShortcut[] {
  const query = fold(rawQuery);
  if (query.length < 2) return [];
  const out: SearchShortcut[] = [];
  const topics = ARCHIVE_TOPICS.map((topic) => ({ topic, score: Math.max(...[topic.name, ...topic.aliases].map((alias) => nearness(query, fold(alias)))) })).filter((m) => m.score > 0);
  // Si la búsqueda completa nombra un tema, no se ofrecen los que solo coinciden en una palabra suelta.
  const best = Math.max(0, ...topics.map((m) => m.score));
  for (const { topic } of topics.filter((m) => m.score === best)) out.push({ kind: "tema", label: topic.name, path: topicPath(topic.slug) });
  for (const guest of GUESTS) {
    if (near(query, fold(guest.name))) out.push({ kind: "invitado", label: guest.name, path: guestPath(guest.slug) });
  }
  // Guía de venezolanidad y sus cuentos: por título o por sus variantes de búsqueda.
  for (const item of [...EDITORIAL_SHORTCUTS, ...ARTICULO_SHORTCUTS]) {
    if ([item.label, ...item.aliases].some((alias) => near(query, fold(alias)))) out.push({ kind: item.kind, label: item.label, path: item.path });
  }
  // Fichas de la biblioteca: por título completo o por sus palabras propias (nombres y términos).
  const queryWords = new Set(query.split(" "));
  for (const f of FICHAS) {
    const title = fold(f.title);
    const names = fold(f.slug.replace(/-/g, " ")).split(" ").filter((w) => w.length >= 5 && !FICHA_STOPWORDS.has(w));
    if (near(query, title) || near(query, fold(f.slug.replace(/-/g, " "))) || names.some((w) => queryWords.has(w))) out.push({ kind: "ficha", label: f.title, path: fichaPath(f.slug) });
  }
  return out;
}
