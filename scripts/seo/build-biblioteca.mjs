// Genera los fragmentos de la Biblioteca digital de la venezolanidad a partir de archivos
// ya versionados: transcripciones públicas de episodios largos y el índice mínimo de Shorts.
//   node scripts/seo/build-biblioteca.mjs            escribe los archivos
//   node scripts/seo/build-biblioteca.mjs --muestra  imprime los primeros fragmentos por tema
// Salidas: public/biblioteca/<slug>.json (todos los fragmentos) y src/data/bibliotecaIndex.json
// (conteos y los primeros fragmentos, para el HTML inicial). Los extractos son literales:
// nunca se reescribe el texto, no se atribuye a nadie y no se consulta la base.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { compileLexicon, excerptAround, findBoilerplate, foldSame, matchTopic, searchable } from "./archiveAnalysis.mjs";
import { BIBLIOTECA_LEXICON } from "./bibliotecaLexicon.mjs";
import { loadInputs } from "./build-archive.mjs";

export const BIBLIOTECA_LIMITS = {
  /** Fragmentos por episodio en un mismo tema y separación mínima entre ellos. */
  perEpisode: 3, minGapSeconds: 300,
  /** Topes por tema. */
  episodeFragments: 150, shortFragments: 40,
  /** Fragmentos que van en el índice (HTML inicial y primera vista). */
  preview: 12, previewShorts: 4,
};

/** Términos centrales y de contexto distintos que aparecen en un tramo. */
const kinds = (theme, m) => { let core = 0, related = 0; for (const term of m.counts.keys()) (theme.terms.get(term) === 2 ? core++ : related++); return { core, related }; };
/** Curaduría: el tramo nombra el tema, trae contexto y no es una simple mención de pasada. */
export const relevant = (theme, m) => { const k = kinds(theme, m); return k.core >= 1 && k.related >= 1 && (k.core >= 2 || k.related >= 2) && m.score >= theme.minScore; };
const quality = (theme, m) => { const k = kinds(theme, m); return 3 * k.core + k.related + m.score; };
/** Transmisiones en vivo y jornadas: charla suelta con el chat, poco útil como fragmento. */
const NOISY_TITLE = /stream|jornada|en vivo|\blive\b|pelotica de goma/i;
const excluded = (theme, folded) => { if (!theme.excludeRe) return false; theme.excludeRe.lastIndex = 0; return theme.excludeRe.test(folded); };

export function buildBiblioteca({ episodes, shorts }, lexicon = BIBLIOTECA_LEXICON) {
  const themes = compileLexicon(lexicon).map((t) => ({ ...t, excludeRe: t.exclude?.length ? new RegExp(`(?<![a-z0-9])(${t.exclude.join("|")})(?:es|s)?(?![a-z0-9])`) : null }));
  const eps = [...episodes].sort((a, b) => a.id.localeCompare(b.id));
  const boilerplate = findBoilerplate(eps);
  const prepared = eps.map((e) => ({ ...e, segs: e.segments.map(([t, text]) => { const nfc = text.normalize("NFC"); return { t: Math.floor(t), text: nfc, folded: searchable(nfc, boilerplate) }; }) }));
  return themes.map((theme) => {
    const perEpisode = [];
    for (const e of prepared) {
      if (NOISY_TITLE.test(e.title)) continue;
      const hits = e.segs.filter((s) => !excluded(theme, s.folded)).map((s) => ({ s, m: matchTopic(theme, s.folded) })).filter(({ m }) => relevant(theme, m))
        .sort((x, y) => quality(theme, y.m) - quality(theme, x.m) || x.s.t - y.s.t);
      const chosen = [];
      for (const h of hits) {
        if (chosen.length >= BIBLIOTECA_LIMITS.perEpisode) break;
        if (chosen.some((c) => Math.abs(c.s.t - h.s.t) < BIBLIOTECA_LIMITS.minGapSeconds)) continue;
        chosen.push(h);
      }
      chosen.forEach((h, rank) => {
        // El extracto se centra en los términos centrales y debe nombrar el tema por sí solo.
        const core = h.m.positions.filter((p) => theme.terms.get(p[2]) === 2).map((p) => p[0]);
        const x = excerptAround(h.s.text, [...core, ...core, ...h.m.positions.map((p) => p[0])]);
        const own = matchTopic(theme, searchable(x));
        if (own.core < 1 || own.counts.size < 2) return;
        if (x) perEpisode.push({ rank, q: quality(theme, h.m), f: { kind: "episodio", id: e.id, title: e.title, date: e.date, t: h.s.t, x } });
      });
    }
    // Primero el mejor tramo de cada episodio; luego los segundos. Así la lista varía de episodio.
    perEpisode.sort((a, b) => a.rank - b.rank || b.q - a.q || b.f.date.localeCompare(a.f.date) || a.f.id.localeCompare(b.f.id));
    const seenText = new Set();
    const episodeFragments = [];
    for (const { f } of perEpisode) {
      const key = foldSame(f.x).slice(0, 80);
      if (seenText.has(key)) continue;
      seenText.add(key);
      episodeFragments.push(f);
      if (episodeFragments.length >= BIBLIOTECA_LIMITS.episodeFragments) break;
    }
    const shortHits = [];
    for (const sh of shorts) {
      const candidates = [sh.lead, ...(sh.m ?? []).map(([, , t, x]) => [t, x])].filter((c) => c && c[1]);
      let best = null;
      for (const [t, x] of candidates) {
        const text = x.normalize("NFC");
        const inText = matchTopic(theme, searchable(text));
        if (inText.core < 1) continue; // el extracto mismo debe nombrar el tema
        if (excluded(theme, searchable(text))) continue;
        const all = matchTopic(theme, `${foldSame(sh.title)} . ${searchable(text)}`);
        if (all.counts.size < 2 || all.score < Math.max(3, theme.minScore - 2)) continue;
        if (!best || quality(theme, all) > best.q) best = { q: quality(theme, all), f: { kind: "short", id: sh.id, title: sh.title, date: sh.date, t: Math.floor(t), x: text } };
      }
      if (best) shortHits.push(best);
    }
    shortHits.sort((a, b) => b.q - a.q || b.f.date.localeCompare(a.f.date) || a.f.id.localeCompare(b.f.id));
    const shortFragments = shortHits.slice(0, BIBLIOTECA_LIMITS.shortFragments).map((h) => h.f);
    return {
      slug: theme.slug, name: theme.name,
      episodeCount: new Set(episodeFragments.map((f) => f.id)).size, shortCount: shortFragments.length,
      fragments: [...episodeFragments, ...shortFragments],
    };
  });
}

export function renderBiblioteca(result) {
  const files = new Map();
  for (const t of result) files.set(`public/biblioteca/${t.slug}.json`, `${JSON.stringify(t)}\n`);
  const index = result.map((t) => ({
    slug: t.slug, name: t.name, episodeCount: t.episodeCount, shortCount: t.shortCount, total: t.fragments.length,
    preview: [
      ...t.fragments.filter((f) => f.kind === "episodio").slice(0, BIBLIOTECA_LIMITS.preview),
      ...t.fragments.filter((f) => f.kind === "short").slice(0, BIBLIOTECA_LIMITS.previewShorts),
    ],
  }));
  files.set("src/data/bibliotecaIndex.json", `[\n${index.map((t) => JSON.stringify(t)).join(",\n")}\n]\n`);
  return files;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = buildBiblioteca(loadInputs());
  if (process.argv.includes("--muestra")) {
    for (const t of result) {
      console.log(`\n## ${t.name} — ${t.fragments.length} fragmentos (${t.episodeCount} episodios, ${t.shortCount} shorts)`);
      for (const f of [...t.fragments.slice(0, 7), ...t.fragments.filter((f) => f.kind === "short").slice(0, 2)]) console.log(`- [${f.kind} ${f.id} ${f.t}s] ${f.title.slice(0, 50)} :: ${f.x.slice(0, 260)}`);
    }
  } else {
    const files = renderBiblioteca(result);
    mkdirSync("public/biblioteca", { recursive: true });
    for (const f of readdirSync("public/biblioteca")) if (!files.has(`public/biblioteca/${f}`)) rmSync(`public/biblioteca/${f}`);
    for (const [file, content] of files) writeFileSync(file, content);
    console.log(result.map((t) => `${t.slug}: ${t.fragments.length} fragmentos (${t.episodeCount} episodios, ${t.shortCount} shorts)`).join("\n"));
  }
}
