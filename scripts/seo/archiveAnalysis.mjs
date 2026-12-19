// Análisis reproducible del archivo: a partir de las transcripciones ya publicadas
// (solo texto y tiempos) detecta temas con evidencia, elige pasajes variados con
// extractos literales, preguntas que aparecen completas con su continuación, y
// relaciones entre episodios y temas. Funciones puras y deterministas: no leen
// archivos ni la base, no generan texto y no atribuyen frases a nadie.

export const LIMITS = {
  /** Episodios mínimos para publicar un tema (evita páginas finas). */
  topicMinEpisodes: 5,
  /** Tramos del episodio que deben tratar el tema para contarlo. */
  episodeMinSegments: 2,
  episodeSegmentShare: 0.03,
  /** Una oración repetida en tres o más episodios se trata como cuña o fórmula y no cuenta. */
  boilerplateEpisodes: 3,
  /** Temas por episodio y pasajes totales por episodio. */
  episodeMaxTopics: 8,
  episodeTargetPassages: 6,
  episodeMaxQuestions: 4,
  questionMinGapSeconds: 240,
  excerptMinWords: 22,
  excerptMaxWords: 55,
  shortExcerptMaxWords: 40,
  topicPassages: 40,
  topicShorts: 24,
  relatedEpisodes: 5,
  relatedEpisodesMax: 8,
  relatedTopics: 5,
};

/** Minúsculas sin tildes, conservando el largo para poder volver al texto original. */
export function foldSame(s) {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c.charCodeAt(0) < 128) { out += c.toLowerCase(); continue; }
    const f = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    out += f.length === 1 ? f : f.length === 0 ? " " : f[0];
  }
  return out;
}
const words = (s) => (s.match(/\S+/g) ?? []).length;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function compileLexicon(lexicon) {
  const seen = new Map();
  return lexicon.map((t) => {
    const terms = new Map();
    for (const c of t.core) terms.set(c, 2);
    for (const r of t.related) if (!terms.has(r)) terms.set(r, 1);
    for (const c of t.core) {
      if (seen.has(c) && seen.get(c) !== t.slug && c !== "hallaca") throw new Error(`término central repetido en dos temas: ${c}`);
      seen.set(c, t.slug);
    }
    const alts = [...terms.keys()].sort((a, b) => b.length - a.length || a.localeCompare(b)).map((x) => esc(x).replace(/ /g, "\\s+"));
    return { ...t, terms, re: new RegExp(`(?<![a-z0-9])(${alts.join("|")})(?:es|s)?(?![a-z0-9])`, "g") };
  });
}

/** Coincidencias de un tema en un texto ya plegado. Cada término cuenta como máximo dos veces. */
export function matchTopic(topic, folded) {
  const counts = new Map();
  const positions = [];
  let score = 0, core = 0;
  topic.re.lastIndex = 0;
  let m;
  while ((m = topic.re.exec(folded))) {
    const term = m[1].replace(/\s+/g, " ");
    const n = (counts.get(term) ?? 0) + 1;
    counts.set(term, n);
    positions.push([m.index, m.index + m[0].length, term]);
    if (n <= 2) { const w = topic.terms.get(term) ?? 1; score += w; if (w === 2) core++; }
  }
  // Un tramo trata el tema si nombra un término central y al menos otro término distinto.
  return { score, core, counts, positions, ok: core >= 1 && counts.size >= 2 && score >= 3 };
}

export function sentences(text) {
  const out = [];
  const re = /[^.!?…]+(?:[.!?…]+["»”)]*|$)/g;
  let m;
  while ((m = re.exec(text))) {
    const lead = m[0].length - m[0].trimStart().length;
    const s = m[0].trim();
    if (s) out.push({ start: m.index + lead, end: m.index + lead + s.length });
  }
  return out;
}

/**
 * Extracto literal alrededor de las coincidencias: oraciones completas cuando caben;
 * si hay que cortar, el corte se marca con «…». Nunca reescribe el texto.
 */
export function excerptAround(text, hitStarts, minWords = LIMITS.excerptMinWords, maxWords = LIMITS.excerptMaxWords) {
  const sents = sentences(text);
  if (!sents.length) return "";
  const hitsIn = (s) => hitStarts.filter((p) => p >= s.start && p < s.end).length;
  let best = 0;
  sents.forEach((s, i) => { if (hitsIn(s) > hitsIn(sents[best])) best = i; });
  const slice = (lo, hi) => text.slice(sents[lo].start, sents[hi].end);
  if (words(slice(best, best)) > maxWords) {
    const s = sents[best];
    const tokens = [...text.slice(s.start, s.end).matchAll(/\S+/g)].map((t) => [s.start + t.index, s.start + t.index + t[0].length]);
    const firstHit = hitStarts.find((p) => p >= s.start && p < s.end) ?? s.start;
    const at = Math.max(0, tokens.findIndex(([a, b]) => firstHit >= a && firstHit < b));
    const from = Math.max(0, Math.min(at - Math.floor(maxWords / 3), tokens.length - maxWords));
    const to = Math.min(tokens.length, from + maxWords) - 1;
    return `${from > 0 ? "… " : ""}${text.slice(tokens[from][0], tokens[to][1])}${to < tokens.length - 1 ? " …" : ""}`;
  }
  // Entre los grupos de oraciones seguidas que caben, el que reúne más coincidencias.
  let lo = best, hi = best, top = -1;
  for (let i = 0; i < sents.length; i++) {
    for (let j = i; j < sents.length && words(slice(i, j)) <= maxWords; j++) {
      if (words(slice(i, j)) < minWords && j < sents.length - 1 && words(slice(i, j + 1)) <= maxWords) continue;
      let n = 0;
      for (let k = i; k <= j; k++) n += hitsIn(sents[k]);
      if (n > top) { top = n; lo = i; hi = j; }
      break;
    }
  }
  const body = slice(lo, hi);
  const openStart = lo === 0 && /^[a-záéíóúñ]/.test(body);
  const openEnd = hi === sents.length - 1 && !/[.!?…]["»”)]*$/.test(body);
  return `${openStart ? "… " : ""}${body}${openEnd ? " …" : ""}`;
}

const blank = (s) => " ".repeat(s.length);
const sentenceKey = (folded) => { const w = folded.match(/[a-z0-9]+/g) ?? []; return w.length >= 7 ? w.join(" ") : ""; };
/** Texto para buscar: sin anotaciones entre corchetes ([música], [risas]) ni oraciones repetidas como fórmula. */
export function searchable(text, boilerplate) {
  let folded = foldSame(text).replace(/\[[^\]]{0,40}\]/g, blank);
  if (boilerplate && boilerplate.size) {
    for (const s of sentences(text)) {
      const key = sentenceKey(folded.slice(s.start, s.end));
      if (key && boilerplate.has(key)) folded = folded.slice(0, s.start) + blank(folded.slice(s.start, s.end)) + folded.slice(s.end);
    }
  }
  return folded;
}
/** Oraciones que se repiten en varios episodios (cuñas de patrocinio, despedidas): no son evidencia de un tema. */
export function findBoilerplate(episodes) {
  const seen = new Map();
  for (const ep of episodes) {
    const mine = new Set();
    for (const [, text] of ep.segments) {
      const folded = foldSame(text);
      for (const s of sentences(text)) { const key = sentenceKey(folded.slice(s.start, s.end)); if (key) mine.add(key); }
    }
    for (const key of mine) seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  return new Set([...seen].filter(([, n]) => n >= LIMITS.boilerplateEpisodes).map(([k]) => k));
}

const joinList = (items) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const TOKEN = /[a-z]{5,}/g;

/** Estadísticas de vocabulario del archivo (solo episodios largos). */
export function corpusStats(episodes, boilerplate) {
  const df = new Map();
  const surface = new Map();
  for (const ep of episodes) {
    const seen = new Set();
    for (const [, text] of ep.segments) {
      const folded = searchable(text, boilerplate);
      TOKEN.lastIndex = 0;
      let m;
      while ((m = TOKEN.exec(folded))) {
        seen.add(m[0]);
        const raw = text.slice(m.index, m.index + m[0].length);
        let forms = surface.get(m[0]);
        if (!forms) surface.set(m[0], (forms = new Map()));
        forms.set(raw, (forms.get(raw) ?? 0) + 1);
      }
    }
    for (const w of seen) df.set(w, (df.get(w) ?? 0) + 1);
  }
  const display = (w) => {
    const forms = surface.get(w);
    if (!forms) return w;
    return [...forms].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
  };
  return { n: episodes.length, df, display };
}

function analyzeEpisode(ep, topics, stats, boilerplate) {
  const segs = ep.segments.map(([t, text]) => ({ t: Math.floor(t), text, folded: searchable(text, boilerplate) }));
  // En episodios largos, la apertura y la despedida (saludos, redes, patrocinios) no cuentan como evidencia.
  const edge = segs.length >= 12 ? 1 : 0;
  // Tramos por tema
  const byTopic = new Map();
  for (const topic of topics) {
    const hits = [];
    segs.forEach((s, i) => { if (i < edge || i >= segs.length - edge) return; const m = matchTopic(topic, s.folded); if (m.ok) hits.push({ i, ...m }); });
    const need = Math.max(LIMITS.episodeMinSegments, Math.ceil(segs.length * LIMITS.episodeSegmentShare));
    if (hits.length >= need) byTopic.set(topic.slug, { hits, strength: hits.reduce((n, h) => n + h.score, 0) / Math.sqrt(segs.length) });
  }
  // Términos propios del episodio
  const tf = new Map();
  for (const s of segs) { TOKEN.lastIndex = 0; let m; while ((m = TOKEN.exec(s.folded))) tf.set(m[0], (tf.get(m[0]) ?? 0) + 1); }
  const distinctive = [...tf]
    .filter(([w, n]) => n >= (segs.length < 15 ? 2 : 5) && (stats.df.get(w) ?? 0) >= 3 && (stats.df.get(w) ?? 0) <= stats.n * 0.2)
    .map(([w, n]) => [w, n * Math.log(stats.n / stats.df.get(w))])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 15);
  return { id: ep.id, title: ep.title, date: ep.date, segs, byTopic, distinctive };
}

function episodePassages(a, published, stats) {
  const used = new Set();
  const usedTimes = new Set();
  const headings = new Set();
  const passages = [];
  const memberships = [...a.byTopic].filter(([slug]) => published.has(slug))
    .sort((x, y) => y[1].strength - x[1].strength || x[0].localeCompare(y[0])).slice(0, LIMITS.episodeMaxTopics);
  for (const [slug, info] of memberships) {
    const topic = published.get(slug);
    // Un ancla por segundo: dos tramos con la misma marca de tiempo no pueden ser pasajes distintos.
    const pick = [...info.hits].filter((h) => !used.has(h.i) && !usedTimes.has(a.segs[h.i].t)).sort((x, y) => y.score - x.score || x.i - y.i)[0];
    if (!pick) continue;
    const seg = a.segs[pick.i];
    const nameFold = foldSame(topic.name);
    const labels = [...pick.counts.keys()].filter((t) => !nameFold.includes(t.replace(/s$/, "")))
      .sort((x, y) => (topic.terms.get(y) ?? 1) - (topic.terms.get(x) ?? 1) || pick.counts.get(y) - pick.counts.get(x) || x.localeCompare(y))
      .slice(0, 3)
      .map((t) => {
        const p = pick.positions.find((q) => q[2] === t);
        const raw = seg.text.slice(p[0], p[1]).replace(/\s+/g, " ");
        // Forma más usada en el archivo (Instagram, TikTok); las frases se muestran en minúsculas.
        return /\s/.test(raw) ? raw.toLowerCase() : stats.display(foldSame(raw)) === foldSame(raw) ? raw.toLowerCase() : stats.display(foldSame(raw));
      });
    let h = labels.length ? `${topic.name}: ${joinList([...new Set(labels)])}` : topic.name;
    if (headings.has(h)) h = topic.name;
    if (headings.has(h)) continue;
    used.add(pick.i); usedTimes.add(seg.t); headings.add(h);
    passages.push({ t: seg.t, h, x: excerptAround(seg.text, pick.positions.map((p) => p[0])), topic: slug });
  }
  // Completa con tramos donde se concentran los términos propios del episodio.
  const own = a.distinctive.map(([w]) => w);
  const candidates = a.segs.map((s, i) => {
    const found = own.filter((w) => new RegExp(`(?<![a-z])${w}(?![a-z])`).test(s.folded));
    return { i, found };
  }).filter((c) => c.found.length >= 2).sort((x, y) => y.found.length - x.found.length || x.i - y.i);
  const usedTerms = new Set();
  for (const c of candidates) {
    if (passages.length >= LIMITS.episodeTargetPassages) break;
    if ([...used].some((u) => Math.abs(u - c.i) < 3)) continue;
    const seg = a.segs[c.i];
    if (usedTimes.has(seg.t)) continue;
    // Cada término propio titula un solo pasaje, para que los titulares no se repitan.
    const fresh = c.found.filter((w) => !usedTerms.has(w));
    if (fresh.length < 2) continue;
    c.found = fresh;
    const h = cap(joinList(c.found.slice(0, 3).map((w) => stats.display(w))));
    if (headings.has(h)) continue;
    for (const w of c.found.slice(0, 3)) usedTerms.add(w);
    const starts = c.found.map((w) => seg.folded.search(new RegExp(`(?<![a-z])${w}(?![a-z])`)));
    used.add(c.i); usedTimes.add(seg.t); headings.add(h);
    passages.push({ t: seg.t, h, x: excerptAround(seg.text, starts), topic: null });
  }
  passages.sort((x, y) => x.t - y.t);
  return { passages, topics: memberships.filter(([slug]) => passages.some((p) => p.topic === slug)).map(([slug]) => slug) };
}

/** Preguntas que aparecen completas («¿…?») y lo que sigue justo después en la transcripción. */
export function episodeQuestions(a, stats, topics) {
  const own = new Set(a.distinctive.map(([w]) => w));
  const found = [];
  const seenQ = new Set();
  a.segs.forEach((seg, i) => {
    const re = /¿[^¿?]{25,170}\?/g;
    let m;
    while ((m = re.exec(seg.text))) {
      const q = m[0].replace(/\s+/g, " ");
      if (words(q) < 6) continue;
      const key = foldSame(q);
      if (seenQ.has(key)) continue;
      const after = `${seg.text.slice(m.index + m[0].length)}${a.segs[i + 1] ? ` ${a.segs[i + 1].text}` : ""}`.trimStart();
      const sents = sentences(after);
      if (!sents.length) continue;
      let hi = 0;
      while (words(after.slice(sents[0].start, sents[hi].end)) < 18 && hi + 1 < sents.length) hi++;
      const answer = after.slice(sents[0].start, sents[hi].end);
      const n = words(answer);
      if (n < 18 || n > 60 || answer.includes("¿") || answer.includes("?") || /\[/.test(q + answer)) continue;
      // Descarta continuaciones entrecortadas (la misma palabra tres veces seguidas).
      if (/(?<![a-z])([a-z]+)(?:\s+\1){2}(?![a-z])/.test(foldSame(answer))) continue;
      const qTokens = new Set((key.match(TOKEN) ?? []).filter((w) => (stats.df.get(w) ?? 0) <= stats.n * 0.35));
      const aTokens = new Set(foldSame(answer).match(TOKEN) ?? []);
      const overlap = [...qTokens].filter((w) => aTokens.has(w));
      // La continuación debe retomar la pregunta y aportar algo más que repetirla.
      const allQ = new Set(key.match(TOKEN) ?? []);
      if (!overlap.length || [...aTokens].filter((w) => !allQ.has(w)).length < 5) continue;
      seenQ.add(key);
      const weight = overlap.length + [...qTokens].filter((w) => own.has(w)).length * 2 + (topics.some((t) => matchTopic(t, key).score > 0) ? 2 : 0);
      found.push({ t: seg.t, q, a: answer, weight, i });
    }
  });
  const picked = [];
  for (const c of [...found].sort((x, y) => y.weight - x.weight || x.t - y.t)) {
    if (picked.length >= LIMITS.episodeMaxQuestions) break;
    if (picked.some((p) => Math.abs(p.t - c.t) < LIMITS.questionMinGapSeconds)) continue;
    picked.push(c);
  }
  return picked.sort((x, y) => x.t - y.t).map(({ t, q, a: answer }) => ({ t, q, a: answer }));
}

const cosine = (a, b) => { let s = 0; for (const [k, v] of a) { const w = b.get(k); if (w) s += v * w; } return s; };
const unit = (pairs, scale) => { const norm = Math.sqrt(pairs.reduce((n, [, v]) => n + v * v, 0)) || 1; return pairs.map(([k, v]) => [k, (v / norm) * scale]); };

/** Temas de un short: mismo criterio que un tramo de episodio, sobre su texto completo y su título. */
export function analyzeShort(short, topics) {
  const chunks = short.chunks.map(([t, text]) => ({ t: Math.floor(t), text, folded: searchable(text) }));
  const all = `${foldSame(short.title)} . ${chunks.map((c) => c.folded).join(" ")}`;
  const matches = [];
  for (const topic of topics) {
    const m = matchTopic(topic, all);
    if (!m.ok) continue;
    const best = chunks.map((c) => ({ c, m: matchTopic(topic, c.folded) })).sort((x, y) => y.m.score - x.m.score || x.c.t - y.c.t)[0];
    if (!best || best.m.score === 0) continue;
    matches.push([topic.slug, m.score, best.c.t, excerptAround(best.c.text, best.m.positions.map((p) => p[0]), 14, LIMITS.shortExcerptMaxWords)]);
  }
  const first = chunks[0];
  return {
    id: short.id, title: short.title, date: short.date, dur: short.dur,
    lead: first ? [first.t, excerptAround(first.text, [0], 14, LIMITS.shortExcerptMaxWords)] : null,
    m: matches.sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])),
  };
}

/**
 * @param {{episodes: Array<{id:string,title:string,date:string,segments:Array<[number,string]>}>, shorts: Array<any>, lexicon: any[]}} input
 */
export function buildArchive({ episodes, shorts, lexicon }) {
  const topics = compileLexicon(lexicon);
  const eps = [...episodes].sort((a, b) => a.id.localeCompare(b.id)).map((e) => ({ ...e, segments: e.segments.map(([t, text]) => [t, text.normalize("NFC")]) }));
  const boilerplate = findBoilerplate(eps);
  const stats = corpusStats(eps, boilerplate);
  const analyzed = eps.map((e) => analyzeEpisode(e, topics, stats, boilerplate));

  // Un tema se publica solo con evidencia en suficientes episodios.
  const support = new Map(topics.map((t) => [t.slug, analyzed.filter((a) => a.byTopic.has(t.slug)).length]));
  const published = new Map(topics.filter((t) => support.get(t.slug) >= LIMITS.topicMinEpisodes).map((t) => [t.slug, t]));

  const episodeData = new Map();
  for (const a of analyzed) {
    const { passages, topics: epTopics } = episodePassages(a, published, stats);
    episodeData.set(a.id, { id: a.id, passages, questions: episodeQuestions(a, stats, topics), topics: epTopics, related: [] });
  }

  // Episodios relacionados: temas compartidos y términos propios en común.
  const vectors = new Map(analyzed.map((a) => {
    const t = unit((episodeData.get(a.id).topics).map((slug) => [`T:${slug}`, a.byTopic.get(slug).strength]), 0.75);
    const w = unit(a.distinctive.map(([word, v]) => [`W:${word}`, v]), 0.65);
    return [a.id, new Map([...t, ...w])];
  }));
  const sims = new Map(analyzed.map((a) => [a.id, []]));
  for (let i = 0; i < analyzed.length; i++) for (let j = i + 1; j < analyzed.length; j++) {
    const s = cosine(vectors.get(analyzed[i].id), vectors.get(analyzed[j].id));
    if (s >= 0.12) { sims.get(analyzed[i].id).push([analyzed[j].id, s]); sims.get(analyzed[j].id).push([analyzed[i].id, s]); }
  }
  const order = (x, y) => y[1] - x[1] || x[0].localeCompare(y[0]);
  const top = new Map([...sims].map(([id, list]) => [id, list.sort(order).slice(0, LIMITS.relatedEpisodes)]));
  const titles = new Map(eps.map((e) => [e.id, e.title]));
  for (const [id, mine] of top) {
    // En ambos sentidos: si otro episodio me enlaza, yo lo enlazo.
    const back = [...top].filter(([other, list]) => other !== id && list.some(([x]) => x === id)).map(([other, list]) => [other, list.find(([x]) => x === id)[1]]);
    const merged = [...new Map([...mine, ...back])].sort(order).slice(0, LIMITS.relatedEpisodesMax);
    episodeData.get(id).related = merged.map(([other]) => ({ id: other, title: titles.get(other) }));
  }
  // La unión puede recortar un lado: se conserva solo lo que queda enlazado en ambos sentidos.
  for (const [id, data] of episodeData) data.related = data.related.filter((r) => episodeData.get(r.id).related.some((b) => b.id === id));

  const byDate = new Map(eps.map((e) => [e.id, e.date]));
  const topicData = [];
  for (const topic of published.values()) {
    const members = analyzed.filter((a) => episodeData.get(a.id).topics.includes(topic.slug))
      .sort((x, y) => y.byTopic.get(topic.slug).strength - x.byTopic.get(topic.slug).strength || x.id.localeCompare(y.id));
    if (members.length < LIMITS.topicMinEpisodes) continue;
    const eList = members.map((a) => {
      const p = episodeData.get(a.id).passages.find((x) => x.topic === topic.slug);
      return { id: a.id, title: a.title, date: byDate.get(a.id), t: p.t, h: p.h, x: p.x };
    });
    const sList = shorts.map((s) => ({ s, m: s.m.find((x) => x[0] === topic.slug) })).filter((x) => x.m)
      .sort((x, y) => y.m[1] - x.m[1] || String(y.s.date).localeCompare(String(x.s.date)) || x.s.id.localeCompare(y.s.id));
    topicData.push({
      slug: topic.slug, name: topic.name, intro: topic.intro,
      aliases: [...new Set([foldSame(topic.name), ...topic.core])],
      episodeCount: eList.length, shortCount: sList.length,
      episodes: eList.slice(0, LIMITS.topicPassages),
      moreEpisodes: eList.slice(LIMITS.topicPassages).map(({ id, title, t }) => ({ id, title, t })),
      shorts: sList.slice(0, LIMITS.topicShorts).map(({ s, m }) => ({ id: s.id, title: s.title, date: s.date, t: m[2], x: m[3] })),
      episodeIds: eList.map((e) => e.id).sort(),
      related: [],
    });
  }
  // Un episodio solo conserva los temas que finalmente se publican.
  const finalSlugs = new Set(topicData.map((t) => t.slug));
  for (const data of episodeData.values()) {
    data.topics = data.topics.filter((s) => finalSlugs.has(s));
    for (const p of data.passages) if (p.topic && !finalSlugs.has(p.topic)) p.topic = null;
  }
  for (const t of topicData) {
    const mine = new Set(t.episodeIds);
    t.related = topicData.filter((o) => o.slug !== t.slug)
      .map((o) => { const inter = o.episodeIds.filter((id) => mine.has(id)).length; return [o, inter / (mine.size + o.episodeIds.length - inter)]; })
      .filter(([, j]) => j > 0).sort((x, y) => y[1] - x[1] || x[0].slug.localeCompare(y[0].slug))
      .slice(0, LIMITS.relatedTopics).map(([o]) => ({ slug: o.slug, name: o.name }));
  }
  topicData.sort((a, b) => a.name.localeCompare(b.name, "es"));

  const list = [...episodeData.values()];
  const coverage = {
    episodes: { total: list.length, withPassages: list.filter((e) => e.passages.length).length, withTopics: list.filter((e) => e.topics.length).length,
      withQuestions: list.filter((e) => e.questions.length).length, withRelated: list.filter((e) => e.related.length).length,
      passages: list.reduce((n, e) => n + e.passages.length, 0), questions: list.reduce((n, e) => n + e.questions.length, 0) },
    shorts: { total: shorts.length, withExcerpt: shorts.filter((s) => s.lead && s.lead[1]).length,
      withTopic: shorts.filter((s) => s.m.some((x) => finalSlugs.has(x[0]))).length,
      shownInTopics: new Set(topicData.flatMap((t) => t.shorts.map((s) => s.id))).size },
    topics: { lexicon: lexicon.length, published: topicData.length, withheld: lexicon.filter((t) => !finalSlugs.has(t.slug)).map((t) => ({ slug: t.slug, episodes: support.get(t.slug) })) },
  };
  return { episodes: episodeData, topics: topicData, coverage, stats, analyzed, boilerplate };
}

/** Términos recurrentes que ningún tema del léxico cubre: material para ampliar el léxico. */
export function uncoveredTerms(result, lexicon, limit = 80) {
  const covered = foldSame(lexicon.flatMap((t) => [...t.core, ...t.related]).join(" "));
  const count = new Map();
  for (const a of result.analyzed) for (const [w] of a.distinctive) count.set(w, (count.get(w) ?? 0) + 1);
  return [...count].filter(([w, n]) => n >= 4 && !covered.includes(w)).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, limit)
    .map(([w, n]) => `${result.stats.display(w)} (${n})`);
}
