// Une bloques de transcripción que se solapan (60 s cada 50 s) quitando solo
// repeticiones EXACTAS palabra por palabra. Si no hay coincidencia exacta, el
// bloque se conserva completo: nunca se descarta texto que no esté ya publicado.

/** Mínimo de palabras idénticas para tratarlo como solape y no como coincidencia casual. */
export const MIN_OVERLAP_WORDS = 4;
const TAIL_WORDS = 800;

/**
 * @param {Array<{start:number,end:number,text:string|null}>} chunks ordenados por índice
 * @returns {Array<[number,string]>} segmentos [segundo de inicio, texto]
 */
export function mergeOverlappingChunks(chunks) {
  const acc = [];
  const out = [];
  let prevEnd = null;
  for (const c of chunks) {
    const words = (c.text ?? "").split(/\s+/).filter(Boolean);
    let k = 0;
    if (acc.length && words.length) {
      const tail = acc.slice(-TAIL_WORDS);
      for (let n = Math.min(tail.length, words.length); n >= MIN_OVERLAP_WORDS; n--) {
        let same = true;
        for (let i = 0; i < n; i++) {
          if (tail[tail.length - n + i] !== words[i]) { same = false; break; }
        }
        if (same) { k = n; break; }
      }
    }
    const rest = words.slice(k);
    if (rest.length) {
      // Si se quitó el solape, el texto restante empieza donde terminó el bloque anterior.
      const start = k > 0 && prevEnd !== null && prevEnd > c.start && prevEnd < c.end ? prevEnd : c.start;
      out.push([Math.max(0, Math.floor(start)), rest.join(" ")]);
      for (const w of rest) acc.push(w);
    }
    prevEnd = c.end;
  }
  return out;
}
