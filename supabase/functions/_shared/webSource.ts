// Clasificación pura de fuentes de tráfico (sin dependencias): la usan la función
// web-collect, el panel privado y las pruebas. Nunca recibe IP, URL completas ni
// identificadores: solo el host del referente y los valores de campaña ya validados.

export const SITE_HOSTS = ["vacilateesto.com", "www.vacilateesto.com"];
export const SITE_ORIGIN = "https://www.vacilateesto.com";

export type Channel = "directo" | "buscador" | "ia" | "social" | "referido" | "campana" | "interno";
export const CHANNEL_LABEL: Record<Channel, string> = {
  directo: "Directo", buscador: "Buscadores", ia: "Asistentes de IA", social: "Redes sociales",
  referido: "Otros sitios", campana: "Campañas con UTM", interno: "Navegación interna",
};

/** Asistentes de IA que el panel muestra siempre, aunque tengan cero. */
export const AI_SOURCES = ["gemini", "chatgpt", "perplexity", "claude", "copilot"] as const;
export const AI_LABEL: Record<(typeof AI_SOURCES)[number], string> = {
  gemini: "Gemini", chatgpt: "ChatGPT", perplexity: "Perplexity", claude: "Claude", copilot: "Copilot",
};

/** Redes de los botones de compartir del blog. */
export const SHARE_NETWORKS = ["whatsapp", "x", "facebook", "linkedin", "telegram", "enlace"] as const;
export type ShareNetwork = (typeof SHARE_NETWORKS)[number];

export const UTM_VALUE = /^[A-Za-z0-9._-]{1,100}$/;
const PRIVATE_PATH = /^\/(dashboard|gira|reset-password|admin|auth|~oauth)(\/|$)/i;
const PATH_SHAPE = /^\/[A-Za-z0-9_\-/.]{0,159}$/;

/** Forma de ruta pública aceptable (la lista real de rutas la valida el navegador). */
export const isCollectablePath = (path: string) => PATH_SHAPE.test(path) && !PRIVATE_PATH.test(path) && !path.includes("..");

// El orden importa: Gemini antes que Google, Copilot antes que Bing.
const HOST_RULES: [RegExp, string, Channel][] = [
  [/(^|\.)(gemini|bard)\.google\.com$/, "gemini", "ia"],
  [/(^|\.)(chatgpt\.com|chat\.openai\.com|openai\.com)$/, "chatgpt", "ia"],
  [/(^|\.)perplexity\.ai$/, "perplexity", "ia"],
  [/(^|\.)claude\.ai$/, "claude", "ia"],
  [/(^|\.)copilot\.microsoft\.com$/, "copilot", "ia"],
  [/(^|\.)google\.[a-z.]{2,6}$/, "google", "buscador"],
  [/(^|\.)bing\.com$/, "bing", "buscador"],
  [/(^|\.)duckduckgo\.com$/, "duckduckgo", "buscador"],
  [/(^|\.)yahoo\.(com|[a-z.]{2,6})$/, "yahoo", "buscador"],
  [/(^|\.)(yandex\.[a-z.]{2,6}|baidu\.com|ecosia\.org|search\.brave\.com)$/, "otros buscadores", "buscador"],
  [/(^|\.)instagram\.com$/, "instagram", "social"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "facebook", "social"],
  [/(^|\.)(x\.com|twitter\.com)$|^t\.co$/, "x", "social"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube", "social"],
  [/(^|\.)tiktok\.com$/, "tiktok", "social"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin", "social"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp", "social"],
  [/(^|\.)(t\.me|telegram\.org)$/, "telegram", "social"],
  [/(^|\.)threads\.(net|com)$/, "threads", "social"],
];
const KNOWN: Record<string, Channel> = Object.fromEntries(HOST_RULES.map(([, s, c]) => [s, c]));

const byHost = (host: string): [string, Channel] | null => {
  for (const [re, source, channel] of HOST_RULES) if (re.test(host)) return [source, channel];
  return null;
};

export type SourceInput = { refHost?: string; utmSource?: string; utmMedium?: string; utmCampaign?: string };
export type SourceResult = { landing: boolean; channel: Channel; source: string; campaign: string };

/**
 * refHost: "" = sin referente; "-" = navegación dentro del sitio (no es una entrada).
 * Una fuente UTM conocida conserva su canal natural (un enlace compartido en WhatsApp
 * sigue siendo «social»); una desconocida va a «Campañas con UTM».
 */
export const classifySource = (i: SourceInput): SourceResult => {
  const host = (i.refHost ?? "").trim().toLowerCase().replace(/^www\./, "");
  if (host === "-" || SITE_HOSTS.includes(host) || SITE_HOSTS.includes(`www.${host}`)) {
    return { landing: false, channel: "interno", source: "interno", campaign: "" };
  }
  const campaign = i.utmCampaign && UTM_VALUE.test(i.utmCampaign) ? i.utmCampaign.toLowerCase() : "";
  if (i.utmSource && UTM_VALUE.test(i.utmSource)) {
    const s = i.utmSource.toLowerCase();
    const hit = byHost(s) ?? (KNOWN[s] ? ([s, KNOWN[s]] as [string, Channel]) : null);
    return hit
      ? { landing: true, channel: hit[1], source: hit[0], campaign }
      : { landing: true, channel: "campana", source: s, campaign };
  }
  if (!host) return { landing: true, channel: "directo", source: "directo", campaign };
  const hit = byHost(host);
  if (hit) return { landing: true, channel: hit[1], source: hit[0], campaign };
  return { landing: true, channel: "referido", source: /^[a-z0-9.-]{1,80}$/.test(host) ? host : "otro", campaign };
};

const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|curl|wget|python|axios|node-fetch|go-http|scrapy|phantom|puppeteer|playwright|selenium|monitor|uptime/i;
/** Orientativo: agentes que se declaran automáticos (o no declaran nada). */
export const isAutomatedAgent = (ua: string | null | undefined) => !ua || ua.length < 20 || BOT_UA.test(ua);

/** País ISO de dos letras entregado por la red; nunca se lee ni guarda la IP. */
export const countryFromHeaders = (get: (name: string) => string | null): string | null => {
  for (const h of ["cf-ipcountry", "x-country-code", "x-vercel-ip-country", "cloudfront-viewer-country"]) {
    const v = (get(h) ?? "").trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(v) && v !== "XX" && v !== "ZZ" && v !== "T1") return v;
  }
  return null;
};
