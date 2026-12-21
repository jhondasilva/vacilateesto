/** Llamadas a las API oficiales con búsqueda web para el Monitor GEO v2.
 * Copia aislada a propósito: geo-collect (versión 1 y su tarea programada) conserva la suya sin cambios.
 * Nunca devuelve, guarda ni registra cuerpos de error ni claves: solo `código · categoría`. */
import { GEO_PLATFORMS, type GeoCitation, type GeoPlatform } from "./geoAnalysis.ts";

export const GEO_PROVIDERS: Record<GeoPlatform, { keyNames: string[]; modelEnv: string; defaultModel: string }> = {
  chatgpt: { keyNames: ["Vacilate_Esto_GEO_CHATGPT", "OPENAI_API_KEY"], modelEnv: "GEO_OPENAI_MODEL", defaultModel: "gpt-4.1" },
  gemini: { keyNames: ["Vacilate_Esto_GEO_GEMINI", "GEMINI_API_KEY"], modelEnv: "GEO_GEMINI_MODEL", defaultModel: "gemini-3.5-flash-lite" },
  claude: { keyNames: ["Vacilate_Esto_GEO_CLAUDE", "ANTHROPIC_API_KEY"], modelEnv: "GEO_ANTHROPIC_MODEL", defaultModel: "claude-sonnet-4-6" },
  perplexity: { keyNames: ["Vacilate_Esto_GEO_PLEXITY", "PERPLEXITY_API_KEY"], modelEnv: "GEO_PERPLEXITY_MODEL", defaultModel: "sonar" },
};
const CALL_TIMEOUT_MS = 60_000;
export type GeoAnswer = { text: string; citations: GeoCitation[]; model: string };
export type SafeError = { code: string; category: string; permanent: boolean };

export class ProviderError extends Error {
  constructor(readonly safe: SafeError) {
    super(`${safe.code} · ${safe.category}`);
    this.name = "ProviderError";
  }
}

export function providerFailure(status: number, raw: string): ProviderError {
  const detail = raw.toLowerCase();
  if (/\binsufficient_quota\b/.test(detail)) return new ProviderError({ code: "INSUFFICIENT_QUOTA", category: "saldo", permanent: true });
  if (/\brate_limit_exceeded\b/.test(detail)) return new ProviderError({ code: "RATE_LIMIT_EXCEEDED", category: "cuota", permanent: true });
  let category = "solicitud";
  if (status === 429 || /quota|rate_limit|too many requests/.test(detail)) category = "cuota";
  else if (status === 402 || /insufficient_(?:funds|balance|credits)|balance|billing|payment_required|credit_balance/.test(detail)) category = "saldo";
  else if (status === 401 || status === 403 || /authentication|unauthorized|invalid_api_key|permission_denied/.test(detail)) category = "autenticación";
  else if (status === 404 || /model.*(?:not|unknown|invalid|does not exist)|model_not_found/.test(detail)) category = "modelo";
  else if (status >= 500) category = "servidor";
  const permanent = status === 429 || (status >= 400 && status < 500 && status !== 408 && status !== 425);
  return new ProviderError({ code: `HTTP_${status}`, category, permanent });
}

export function safeError(error: unknown): SafeError {
  if (error instanceof ProviderError) return error.safe;
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) return { code: "TIMEOUT", category: "tiempo", permanent: false };
  return { code: "PROVIDER_ERROR", category: "red o procesamiento", permanent: false };
}

export function readProviderKey(platform: GeoPlatform, env: (name: string) => string | undefined) {
  for (const name of GEO_PROVIDERS[platform].keyNames) {
    const value = env(name);
    // Una clave de conexión intermediada no sirve para la API directa del proveedor.
    if (value && !value.startsWith("lovc_")) return { name, value };
  }
  return null;
}

async function post(url: string, headers: Record<string, string>, body: unknown) {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body), signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
    });
  } catch (error) {
    const safe = safeError(error);
    throw new ProviderError(safe.code === "PROVIDER_ERROR" ? { code: "FETCH_ERROR", category: "red", permanent: false } : safe);
  }
  const raw = await res.text();
  if (!res.ok) throw providerFailure(res.status, raw);
  try { return JSON.parse(raw); } catch { throw new ProviderError({ code: "INVALID_RESPONSE", category: "respuesta", permanent: true }); }
}

export function cleanCitations(list: GeoCitation[]): GeoCitation[] {
  const seen = new Set<string>();
  const out: GeoCitation[] = [];
  for (const c of list) {
    try {
      const url = new URL(c.url);
      if (!/^https?:$/.test(url.protocol) || seen.has(url.href)) continue;
      seen.add(url.href);
      out.push(c.title ? { url: url.href, title: String(c.title).slice(0, 300) } : { url: url.href });
    } catch { /* descartada */ }
    if (out.length >= 50) break;
  }
  return out;
}

async function resolveRedirect(url: string): Promise<string> {
  if (!url.includes("vertexaisearch.cloud.google.com")) return url;
  try {
    const res = await fetch(url, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(8_000) });
    return res.headers.get("location") ?? url;
  } catch { return url; }
}

export function perplexityCitations(data: { search_results?: unknown; citations?: unknown }): GeoCitation[] {
  const out: GeoCitation[] = [];
  for (const r of Array.isArray(data.search_results) ? data.search_results : []) {
    if (r && typeof r.url === "string") out.push({ url: r.url, title: typeof r.title === "string" ? r.title : undefined });
  }
  for (const url of Array.isArray(data.citations) ? data.citations : []) if (typeof url === "string") out.push({ url });
  return out;
}

export const GEO_CALLERS: Record<GeoPlatform, (key: string, model: string, prompt: string) => Promise<GeoAnswer>> = {
  async chatgpt(key, model, prompt) {
    const data = await post("https://api.openai.com/v1/responses", { Authorization: `Bearer ${key}` },
      { model, input: prompt, tools: [{ type: "web_search" }] });
    let text = "";
    const citations: GeoCitation[] = [];
    for (const item of data.output ?? []) {
      if (item.type !== "message") continue;
      for (const part of item.content ?? []) {
        if (part.type !== "output_text") continue;
        text += part.text ?? "";
        for (const a of part.annotations ?? []) if (a.type === "url_citation" && a.url) citations.push({ url: a.url, title: a.title });
      }
    }
    return { text, citations, model: data.model ?? model };
  },
  async claude(key, model, prompt) {
    const data = await post("https://api.anthropic.com/v1/messages", { "x-api-key": key, "anthropic-version": "2023-06-01" }, {
      model, max_tokens: 2048, messages: [{ role: "user", content: prompt }],
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }],
    });
    let text = "";
    const citations: GeoCitation[] = [];
    for (const block of data.content ?? []) {
      if (block.type !== "text") continue;
      text += block.text ?? "";
      for (const c of block.citations ?? []) if (c.url) citations.push({ url: c.url, title: c.title });
    }
    return { text, citations, model: data.model ?? model };
  },
  async gemini(key, model, prompt) {
    const data = await post(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      { "x-goog-api-key": key }, { contents: [{ role: "user", parts: [{ text: prompt }] }], tools: [{ google_search: {} }] });
    const candidate = data.candidates?.[0];
    const text = (candidate?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
    const citations: GeoCitation[] = [];
    for (const chunk of candidate?.groundingMetadata?.groundingChunks ?? []) {
      if (chunk.web?.uri) citations.push({ url: await resolveRedirect(chunk.web.uri), title: chunk.web.title });
    }
    return { text, citations, model: data.modelVersion ?? model };
  },
  async perplexity(key, model, prompt) {
    const data = await post("https://api.perplexity.ai/chat/completions", { Authorization: `Bearer ${key}` },
      { model, messages: [{ role: "user", content: prompt }] });
    return { text: data.choices?.[0]?.message?.content ?? "", citations: perplexityCitations(data), model: data.model ?? model };
  },
};
export { GEO_PLATFORMS };
