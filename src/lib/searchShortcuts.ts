/** Accesos directos del buscador: lleva sinónimos y errores comunes al tema o invitado canónico. */
import { GUESTS, guestPath } from "@/data/guests";
import { TOPICS, topicPath } from "@/data/topics";

export type SearchShortcut = { kind: "tema" | "invitado"; label: string; path: string };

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

const near = (query: string, target: string) => {
  if (query === target) return true;
  // Variantes cortas ("ia") solo por coincidencia exacta.
  if (target.length < 5 || query.length < 5) return false;
  if (` ${query} `.includes(` ${target} `)) return true;
  return editDistance(query, target, target.length >= 12 ? 2 : 1) <= (target.length >= 12 ? 2 : 1);
};

export function findSearchShortcuts(rawQuery: string): SearchShortcut[] {
  const query = fold(rawQuery);
  if (query.length < 2) return [];
  const out: SearchShortcut[] = [];
  for (const topic of TOPICS) {
    if ([topic.name, ...topic.aliases].some((alias) => near(query, fold(alias)))) {
      out.push({ kind: "tema", label: topic.name, path: topicPath(topic.slug) });
    }
  }
  for (const guest of GUESTS) {
    if (near(query, fold(guest.name))) out.push({ kind: "invitado", label: guest.name, path: guestPath(guest.slug) });
  }
  return out;
}
