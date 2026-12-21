// Cola editorial interna para ampliar la biblioteca hacia 150 fichas, con control humano.
// NO redacta ni publica nada: solo propone videos reales de la lista oficial de Cuentos que
// todavía no alimentan ninguna ficha, con su extracto literal ya versionado, un área y un ámbito
// sugeridos y el estado «pendiente». Una ficha solo existe cuando un editor la escribe en
// src/data/fichas.ts y añade su fragmento a fichaFragmentSpec.json.
// Solo lee archivos del proyecto; conserva las decisiones humanas (estado, notas) de corridas previas.
//   node scripts/seo/build-ficha-queue.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const OUT = "scripts/seo/data/fichaQueue.json";
const TARGET = 150;            // fichas totales a las que se quiere llegar
const VENEZUELA_SHARE = 0.4;   // criterio interno de selección; nunca se muestra al lector
const RESERVE = 1.5;           // candidatos por cupo, para que el editor pueda descartar
const MIN_SECONDS = 45;        // un Cuento más corto rara vez sostiene una ficha
const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const shorts = read("scripts/seo/data/shortsIndex.json");
const cuentos = new Set(read("scripts/seo/data/formatMembership.json")["Vacílate Esto Cuentos"]);
const spec = read("scripts/seo/data/fichaFragmentSpec.json");
const usedIds = new Set(Object.values(spec).flat().map((x) => x[0]));
const fichasSrc = readFileSync("src/data/fichas.ts", "utf8");
const existing = [...fichasSrc.matchAll(/slug: "([a-z0-9-]+)", area: "([a-z-]+)", scope: "(venezuela|mundo)"/g)].map((m) => ({ slug: m[1], area: m[2], scope: m[3] }));
const previous = new Map((existsSync(OUT) ? read(OUT).candidates : []).map((c) => [c.id, c]));

const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const AREA_BY_TOPIC = {
  "gastronomia-venezolana": "gastronomia", "ramen-y-the-rameniers": "gastronomia",
  futbol: "deportes", beisbol: "deportes", "deportes-y-atletas": "deportes", "pelotica-de-goma": "deportes",
  "turismo-en-venezuela": "viajes", "montana-y-aventura": "viajes", "caracas-y-sus-lugares": "viajes",
  publicidad: "marketing", "marcas-y-branding": "marketing", "marketing-y-estrategia": "marketing", "marketing-de-influencia": "marketing",
  "cine-y-series": "cultura-pop", "videojuegos-y-esports": "cultura-pop", musica: "cultura-pop", "television-radio-y-medios": "cultura-pop",
  "cultura-e-identidad-venezolana": "tradiciones-y-expresiones",
};
const AREA_BY_WORD = [
  ["gastronomia", /\b(comida|plato|receta|pizza|hamburguesa|helado|chocolate|cafe|queso|salsa|pan|arepa|hallaca|cerveza|ron|vino|dulce|restaurante|cocina|sopa|taco|sandwich|galleta|postre)\b/],
  ["deportes", /\b(futbol|beisbol|baloncesto|basket|mundial|olimpic\w*|jugador|equipo|gol|estadio|boxe\w*|tenis|formula 1|nba|fifa|atleta|campeon\w*|maraton)\b/],
  ["viajes", /\b(viaje|viajar|isla|pueblo|ciudad|aeropuerto|hotel|turis\w*|playa|montana|pais|museo|puente|carretera|avion|tren|rio|selva|desierto)\b/],
  ["marketing", /\b(marca|comercial|publicidad|campana|logo|eslogan|slogan|anuncio|empresa|producto|venta|cliente|consumidor)\b/],
  ["cultura-pop", /\b(pelicula|serie|disney|pixar|netflix|videojuego|nintendo|cancion|banda|cantante|actor|actriz|oscar|comic|anime|youtuber|juguete|marvel)\b/],
  ["tradiciones-y-expresiones", /\b(tradicion|expresion|palabra|refran|fiesta|navidad|costumbre|se dice|significa)\b/],
];
const VENEZUELA = /\b(venezuel\w*|caracas|caraque\w*|maracaibo|merida|margarita|zulia|llanero|llano|bolivar|guaira|valencia|barquisimeto|orinoco|criollo|vinotinto|andes|maracay|tachira|falcon|sucre|guayana|roraima|avila)\b/;

function suggest(s) {
  const text = fold(`${s.title} ${s.lead?.[1] ?? ""} ${(s.m ?? []).map((m) => m[3] ?? "").join(" ")}`);
  const byTopic = (s.m ?? []).map((m) => AREA_BY_TOPIC[m[0]]).find(Boolean);
  const byWord = AREA_BY_WORD.find(([, re]) => re.test(text))?.[0];
  return {
    area: byTopic ?? byWord ?? "historias-y-personajes",
    areaBasis: byTopic ? "tema del archivo" : byWord ? "palabras del extracto" : "sin señal: revisar",
    scope: VENEZUELA.test(text) ? "venezuela" : "mundo",
  };
}
const titleKey = (t) => fold(t).replace(/\|.*$/, "").replace(/[^a-z0-9]+/g, " ").trim();

// Un candidato por título (hay Cuentos resubidos): se queda el más largo.
const byTitle = new Map();
for (const s of shorts) {
  if (!cuentos.has(s.id) || usedIds.has(s.id) || !s.lead?.[1] || (s.dur ?? 0) < MIN_SECONDS) continue;
  if (/#?shorts?\b.*(promo|trailer)|pr[oó]ximamente|estreno/i.test(s.title)) continue;
  const key = titleKey(s.title);
  if (key.length < 12) continue;
  const prev = byTitle.get(key);
  if (!prev || (s.dur ?? 0) > (prev.dur ?? 0)) byTitle.set(key, s);
}
const pool = [...byTitle.values()].map((s) => ({ s, ...suggest(s) }))
  // Más sustancia primero: señal temática, luego duración; desempate estable por id.
  .sort((a, b) => (b.s.m?.length ? 1 : 0) - (a.s.m?.length ? 1 : 0) || (b.s.dur ?? 0) - (a.s.dur ?? 0) || a.s.id.localeCompare(b.s.id));

const have = { venezuela: existing.filter((f) => f.scope === "venezuela").length, mundo: existing.filter((f) => f.scope === "mundo").length };
const need = { venezuela: Math.max(0, Math.round(TARGET * VENEZUELA_SHARE) - have.venezuela), mundo: Math.max(0, Math.round(TARGET * (1 - VENEZUELA_SHARE)) - have.mundo) };
const AREAS = ["historias-y-personajes", "gastronomia", "viajes", "deportes", "marketing", "cultura-pop", "tradiciones-y-expresiones"];
const picked = [];
for (const scope of ["venezuela", "mundo"]) {
  const quota = Math.ceil(need[scope] * RESERVE);
  const queues = AREAS.map((a) => pool.filter((c) => c.scope === scope && c.area === a));
  // Reparto por turnos entre áreas, para que ninguna acapare la cola.
  for (let i = 0; picked.filter((c) => c.scope === scope).length < quota && queues.some((q) => q.length > i); i++) {
    for (const q of queues) if (q[i] && picked.filter((c) => c.scope === scope).length < quota) picked.push(q[i]);
  }
}

const candidates = picked.map(({ s, area, areaBasis, scope }) => {
  const old = previous.get(s.id);
  return {
    id: s.id, title: s.title, date: s.date.slice(0, 10), seconds: s.dur, url: `https://www.youtube.com/watch?v=${s.id}`,
    areaSugerida: area, baseDelArea: areaBasis, ambitoSugerido: scope,
    extracto: s.lead[1], // literal de la transcripción automática ya versionada; puede traer errores
    estado: old?.estado ?? "pendiente", // pendiente | aprobada | descartada | publicada (solo lo cambia una persona)
    revisadoPor: old?.revisadoPor ?? null, notas: old?.notas ?? null,
  };
});
const count = (fn) => Object.fromEntries(AREAS.map((a) => [a, candidates.filter((c) => c.areaSugerida === a && fn(c)).length]));
writeFileSync(OUT, `${JSON.stringify({
  generatedAt: new Date().toISOString().slice(0, 10),
  proposito: "Cola interna de candidatos a ficha. Nada de aquí se publica solo: cada ficha la redacta y aprueba una persona.",
  reglas: [
    "Ver el video completo antes de aprobar; el extracto es automático y puede tener errores.",
    "Confirmar área y ámbito: son sugerencias de un léxico, no una clasificación.",
    "Escribir la ficha solo con lo que se dice en el video; leyendas y versiones, como tales.",
    "Añadir aviso de transparencia si hay mención comercial.",
    "Al publicar: redactar en src/data/fichas.ts, añadir el fragmento a fichaFragmentSpec.json, regenerar y marcar «publicada».",
  ],
  objetivo: { fichas: TARGET, existentes: existing.length, faltan: TARGET - existing.length, faltanVenezuela: need.venezuela, faltanMundo: need.mundo },
  resumen: { candidatos: candidates.length, venezuela: count((c) => c.ambitoSugerido === "venezuela"), mundo: count((c) => c.ambitoSugerido === "mundo"), descartadosPorYaUsados: usedIds.size },
  candidates,
}, null, 1)}\n`);
console.log(`candidatos: ${candidates.length} (Venezuela ${candidates.filter((c) => c.ambitoSugerido === "venezuela").length}, mundo ${candidates.filter((c) => c.ambitoSugerido === "mundo").length}); universo revisado: ${pool.length}`);
