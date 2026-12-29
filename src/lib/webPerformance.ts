// Lectura del informe agregado y señales orientativas del panel de rendimiento web.
// Las señales describen patrones; ninguna afirma una causa.
import { AI_SOURCES, type Channel } from "../../supabase/functions/_shared/webSource";

export * from "../../supabase/functions/_shared/webSource";

export type WebReport = {
  first_day: string | null;
  totals: { views: number; landings: number; shares: number; bot_views: number };
  by_day: { day: string; views: number; landings: number; bot: number }[];
  sources: { channel: Channel; source: string; landings: number }[];
  countries: { country: string; views: number; landings: number; direct_landings: number }[];
  pages: { path: string; views: number; landings: number }[];
  campaigns: { source: string; campaign: string; landings: number }[];
  shares: { network: string; path: string; count: number }[];
};

export const EMPTY_REPORT: WebReport = {
  first_day: null, totals: { views: 0, landings: 0, shares: 0, bot_views: 0 },
  by_day: [], sources: [], countries: [], pages: [], campaigns: [], shares: [],
};

/** Hoy en Caracas (UTC-4, sin horario de verano) como AAAA-MM-DD. */
export const caracasToday = (now = new Date()) => new Date(now.getTime() - 4 * 3600 * 1000).toISOString().slice(0, 10);
export const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const pct = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 1000) / 10 : 0);

/** Entradas por canal, de mayor a menor. */
export const byChannel = (r: WebReport) => {
  const m = new Map<Channel, number>();
  r.sources.forEach((s) => m.set(s.channel, (m.get(s.channel) ?? 0) + s.landings));
  return [...m.entries()].map(([channel, landings]) => ({ channel, landings })).sort((a, b) => b.landings - a.landings);
};

/** Los cinco asistentes siempre presentes, con cero cuando no hubo entradas. */
export const aiReferrals = (r: WebReport) =>
  AI_SOURCES.map((source) => ({
    source,
    landings: r.sources.filter((s) => s.channel === "ia" && s.source === source).reduce((a, s) => a + s.landings, 0),
  }));

export const sharesByNetwork = (r: WebReport) => {
  const m = new Map<string, number>();
  r.shares.forEach((s) => m.set(s.network, (m.get(s.network) ?? 0) + s.count));
  return [...m.entries()].map(([network, count]) => ({ network, count })).sort((a, b) => b.count - a.count);
};

export type Signal = { id: string; title: string; detail: string };

const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export const SIGNAL_RULES = {
  spikeFactor: 3, spikeMinViews: 30, spikeMinDays: 7,
  countryMinLandings: 20, countryMinShare: 15, countryDirectShare: 90,
  automatedShare: 10, automatedMin: 20,
  unknownCountryShare: 25, unknownMin: 20,
};

/** Señales orientativas sobre la medición propia. Describen, no diagnostican. */
export const detectSignals = (r: WebReport, countryName: (code: string) => string = (c) => c): Signal[] => {
  const R = SIGNAL_RULES;
  const out: Signal[] = [];
  if (r.by_day.length >= R.spikeMinDays) {
    const med = median(r.by_day.map((d) => d.views));
    r.by_day.filter((d) => d.views >= R.spikeMinViews && med > 0 && d.views >= med * R.spikeFactor).forEach((d) =>
      out.push({ id: `pico-${d.day}`, title: `Día con vistas muy por encima de lo habitual: ${d.day}`,
        detail: `${d.views} vistas frente a una mediana diaria de ${med} en el rango.` }));
  }
  r.countries.forEach((c) => {
    if (c.country === "ZZ" || c.landings < R.countryMinLandings) return;
    const share = pct(c.landings, r.totals.landings), direct = pct(c.direct_landings, c.landings);
    if (share >= R.countryMinShare && direct >= R.countryDirectShare) {
      out.push({ id: `pais-${c.country}`, title: `Entradas casi todas directas desde ${countryName(c.country)}`,
        detail: `${c.landings} entradas (${share}% del total); ${direct}% sin referente ni campaña.` });
    }
  });
  const allViews = r.totals.views + r.totals.bot_views;
  if (r.totals.bot_views >= R.automatedMin && pct(r.totals.bot_views, allViews) >= R.automatedShare) {
    out.push({ id: "automatizado", title: "Proporción alta de agentes que se declaran automáticos",
      detail: `${r.totals.bot_views} de ${allViews} vistas recibidas (${pct(r.totals.bot_views, allViews)}%). Ya están fuera de los totales.` });
  }
  const unknown = r.countries.find((c) => c.country === "ZZ");
  if (unknown && unknown.views >= R.unknownMin && pct(unknown.views, r.totals.views) >= R.unknownCountryShare) {
    out.push({ id: "pais-desconocido", title: "Muchas vistas sin país identificado",
      detail: `${unknown.views} de ${r.totals.views} vistas (${pct(unknown.views, r.totals.views)}%).` });
  }
  return out;
};

export type ProviderCountries = { name: string; countries: readonly { code: string; value: number }[] };

/**
 * Compara el reparto por país de dos proveedores sobre los países que ambos listan.
 * Devuelve solo las diferencias de al menos `factor` veces; no explica la causa.
 */
export const providerGaps = (a: ProviderCountries, b: ProviderCountries, factor = 3) =>
  a.countries.flatMap((ca) => {
    const cb = b.countries.find((x) => x.code === ca.code);
    if (!cb || !ca.value || !cb.value) return [];
    const ratio = Math.max(ca.value, cb.value) / Math.min(ca.value, cb.value);
    return ratio >= factor
      ? [{ code: ca.code, a: ca.value, b: cb.value, higher: ca.value > cb.value ? a.name : b.name, ratio: Math.round(ratio * 10) / 10 }]
      : [];
  });
