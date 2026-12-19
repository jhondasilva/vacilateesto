// Monitor GEO: recolección por API oficial con búsqueda web, solo para el mes en curso (Caracas).
// Acceso: administrador verificado (JWT + is_allowed_user) o pase de un solo uso del programador.
// Nunca sobrescribe respuestas existentes ni celdas cargadas a mano, y no llama a ninguna
// plataforma cuya clave de servidor no exista.
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { analyzeGeoResponse, GEO_EXCLUDED_QUESTION_IDS, GEO_PLATFORMS, type GeoCitation, type GeoPlatform } from "../_shared/geoAnalysis.ts";

type CollectedPlatform = GeoPlatform;
const COLLECT_PLATFORMS: CollectedPlatform[] = [...GEO_PLATFORMS];
const PROVIDERS: Record<CollectedPlatform, { keyNames: string[]; modelEnv: string; defaultModel: string }> = {
  chatgpt: { keyNames: ["Vacilate_Esto_GEO_CHATGPT", "OPENAI_API_KEY"], modelEnv: "GEO_OPENAI_MODEL", defaultModel: "gpt-4.1" },
  gemini: { keyNames: ["Vacilate_Esto_GEO_GEMINI", "GEMINI_API_KEY"], modelEnv: "GEO_GEMINI_MODEL", defaultModel: "gemini-3.5-flash-lite" },
  claude: { keyNames: ["Vacilate_Esto_GEO_CLAUDE", "ANTHROPIC_API_KEY"], modelEnv: "GEO_ANTHROPIC_MODEL", defaultModel: "claude-sonnet-4-6" },
  perplexity: { keyNames: ["Vacilate_Esto_GEO_PLEXITY", "PERPLEXITY_API_KEY"], modelEnv: "GEO_PERPLEXITY_MODEL", defaultModel: "sonar" },
};
const MAX_ATTEMPTS = 5;
const BUDGET_MS = 100_000;
const CALL_TIMEOUT_MS = 60_000;
const QUOTA_COOLDOWN_MS = 30 * 60_000;
const INSUFFICIENT_QUOTA = "INSUFFICIENT_QUOTA · saldo";

const Body = z.object({
  action: z.enum(["status", "collect"]),
  cellId: z.string().uuid().optional(),
  // Limita la corrida a una sola plataforma; sin él se recorren todas las que tengan clave.
  platform: z.enum(GEO_PLATFORMS).optional(),
  ticket: z.string().uuid().optional(),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

type Answer = { text: string; citations: GeoCitation[]; model: string };

type SafeError = { code: string; category: string; permanent: boolean };

class ProviderError extends Error {
  constructor(readonly safe: SafeError) {
    super(`${safe.code} · ${safe.category}`);
    this.name = "ProviderError";
  }
}

function providerFailure(status: number, raw: string): ProviderError {
  // El cuerpo solo se inspecciona para clasificar; nunca se devuelve, persiste ni registra.
  const detail = raw.toLowerCase();
  // Solo códigos conocidos: ni cuerpos de error ni valores arbitrarios se persisten.
  if (/\binsufficient_quota\b/.test(detail)) {
    return new ProviderError({ code: "INSUFFICIENT_QUOTA", category: "saldo", permanent: true });
  }
  if (/\brate_limit_exceeded\b/.test(detail)) {
    return new ProviderError({ code: "RATE_LIMIT_EXCEEDED", category: "cuota", permanent: true });
  }
  let category = "solicitud";
  if (status === 429 || /quota|rate_limit|too many requests/.test(detail)) category = "cuota";
  else if (status === 402 || /insufficient_(?:funds|balance|credits)|balance|billing|payment_required|credit_balance/.test(detail)) category = "saldo";
  else if (status === 401 || status === 403 || /authentication|unauthorized|invalid_api_key|permission_denied/.test(detail)) category = "autenticación";
  else if (status === 404 || /model.*(?:not|unknown|invalid|does not exist)|model_not_found/.test(detail)) category = "modelo";
  else if (status >= 500) category = "servidor";
  const permanent = status === 429 || (status >= 400 && status < 500 && status !== 408 && status !== 425);
  return new ProviderError({ code: `HTTP_${status}`, category, permanent });
}

function safeError(error: unknown): SafeError {
  if (error instanceof ProviderError) return error.safe;
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
    return { code: "TIMEOUT", category: "tiempo", permanent: false };
  }
  return { code: "PROVIDER_ERROR", category: "red o procesamiento", permanent: false };
}

function readProviderKey(platform: CollectedPlatform) {
  for (const name of PROVIDERS[platform].keyNames) {
    const value = Deno.env.get(name);
    // Una clave de conexión intermediada no sirve para la API directa del proveedor.
    if (value && !value.startsWith("lovc_")) return { name, value };
  }
  return null;
}

async function quotaBlocked(admin: SupabaseClient, platform: CollectedPlatform, now = Date.now()) {
  const { data, error } = await admin.from("geo_cells")
    .select("id").eq("platform", platform).eq("source", "api")
    .eq("error_message", INSUFFICIENT_QUOTA)
    .gte("claimed_at", new Date(now - QUOTA_COOLDOWN_MS).toISOString())
    .limit(1).maybeSingle();
  // Si no se puede verificar la pausa, no arriesgar una llamada adicional.
  return Boolean(error || data);
}

async function post(url: string, headers: Record<string, string>, body: unknown) {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof ProviderError) throw error;
    const safe = safeError(error);
    throw new ProviderError(safe.code === "PROVIDER_ERROR" ? { code: "FETCH_ERROR", category: "red", permanent: false } : safe);
  }
  const raw = await res.text();
  if (!res.ok) throw providerFailure(res.status, raw);
  try {
    return JSON.parse(raw);
  } catch {
    throw new ProviderError({ code: "INVALID_RESPONSE", category: "respuesta", permanent: true });
  }
}

function cleanCitations(list: GeoCitation[]): GeoCitation[] {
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

/** Gemini devuelve enlaces de redirección; se guarda el destino real cuando se puede resolver. */
async function resolveRedirect(url: string): Promise<string> {
  if (!url.includes("vertexaisearch.cloud.google.com")) return url;
  try {
    const res = await fetch(url, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(8_000) });
    return res.headers.get("location") ?? url;
  } catch { return url; }
}

const CALLERS: Record<CollectedPlatform, (key: string, model: string, prompt: string) => Promise<Answer>> = {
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
    // API Sonar: busca en la web en cada consulta y devuelve las fuentes usadas.
    const data = await post("https://api.perplexity.ai/chat/completions", { Authorization: `Bearer ${key}` },
      { model, messages: [{ role: "user", content: prompt }] });
    return { text: data.choices?.[0]?.message?.content ?? "", citations: perplexityCitations(data), model: data.model ?? model };
  },
};

/** Fuentes de Sonar: resultados con título cuando existen, más las URL sueltas de `citations`. */
function perplexityCitations(data: { search_results?: unknown; citations?: unknown }): GeoCitation[] {
  const out: GeoCitation[] = [];
  for (const r of Array.isArray(data.search_results) ? data.search_results : []) {
    if (r && typeof r.url === "string") out.push({ url: r.url, title: typeof r.title === "string" ? r.title : undefined });
  }
  for (const url of Array.isArray(data.citations) ? data.citations : []) if (typeof url === "string") out.push({ url });
  return out;
}

/** Plataformas de una corrida: las que tienen clave y, si se pidió una, solo esa. */
function selectPlatforms(keys: Record<CollectedPlatform, boolean>, only?: CollectedPlatform) {
  const requested = COLLECT_PLATFORMS.filter((p) => !only || p === only);
  return { active: requested.filter((p) => keys[p]), missingKeys: requested.filter((p) => !keys[p]) };
}

// Pruebas locales integradas para mantener el cambio limitado a este archivo.
if (Deno.env.get("GEO_COLLECT_SELF_TEST") === "1") {
  const check = (condition: boolean) => { if (!condition) throw new Error("Safety check failed"); };
  Deno.test("insufficient_quota se distingue y no expone el cuerpo", () => {
    const failure = providerFailure(429, JSON.stringify({ error: { code: "insufficient_quota", message: "private-token" } }));
    check(failure.safe.code === "INSUFFICIENT_QUOTA" && failure.safe.category === "saldo" && failure.safe.permanent);
    check(!failure.message.includes("private-token"));
  });
  Deno.test("rate_limit_exceeded detiene la corrida sin activar pausa por saldo", () => {
    const failure = providerFailure(429, '{"error":{"code":"rate_limit_exceeded"}}');
    check(failure.safe.code === "RATE_LIMIT_EXCEEDED" && failure.safe.permanent);
    check(failure.message !== INSUFFICIENT_QUOTA);
  });
  Deno.test("404 se clasifica como modelo y no se repite", () => {
    const failure = providerFailure(404, "private-token");
    check(failure.safe.category === "modelo" && failure.safe.permanent && !failure.message.includes("private-token"));
  });
  Deno.test("defaults y plataformas conservan la selección solicitada", () => {
    check(PROVIDERS.claude.defaultModel === "claude-sonnet-4-6");
    check(PROVIDERS.gemini.defaultModel === "gemini-3.5-flash-lite");
    check(COLLECT_PLATFORMS.join(",") === "chatgpt,gemini,claude,perplexity");
    check(PROVIDERS.perplexity.keyNames.join(",") === "Vacilate_Esto_GEO_PLEXITY,PERPLEXITY_API_KEY");
    check(PROVIDERS.perplexity.defaultModel === "sonar");
    check(QUOTA_COOLDOWN_MS === 1_800_000);
  });
  Deno.test("platform limita la corrida a ese proveedor; sin él van los cuatro", () => {
    const all = { chatgpt: true, gemini: true, claude: true, perplexity: true };
    check(selectPlatforms(all, "perplexity").active.join(",") === "perplexity");
    check(selectPlatforms(all).active.join(",") === "chatgpt,gemini,claude,perplexity");
    const none = selectPlatforms({ ...all, perplexity: false }, "perplexity");
    check(none.active.length === 0 && none.missingKeys.join(",") === "perplexity");
    check(Body.safeParse({ action: "collect", platform: "otra" }).success === false);
  });
  Deno.test("Sonar: citas reales con título y sin duplicados; 401 de saldo no expone el cuerpo", () => {
    const list = cleanCitations(perplexityCitations({
      search_results: [{ title: "Historia", url: "https://www.vacilateesto.com/historia" }, { url: 5 }],
      citations: ["https://www.vacilateesto.com/historia", "https://example.com/a", "no es url"],
    }));
    check(JSON.stringify(list) === JSON.stringify([{ url: "https://www.vacilateesto.com/historia", title: "Historia" }, { url: "https://example.com/a" }]));
    const failure = providerFailure(401, '{"error":{"type":"insufficient_quota","message":"private-token"}}');
    check(failure.safe.code === "INSUFFICIENT_QUOTA" && !failure.message.includes("private-token"));
    check(providerFailure(401, "private-token").safe.category === "autenticación");
  });
  Deno.test("las preguntas 8 y 9 quedan fuera de la recolección", () => {
    check(GEO_EXCLUDED_QUESTION_IDS.join(",") === "8,9");
  });
  for (const scenario of [
    { name: "pausa al proveedor con saldo insuficiente reciente", age: 29 * 60_000, platform: "chatgpt", blocked: true },
    { name: "permite reintentar después de 30 minutos", age: 31 * 60_000, platform: "chatgpt", blocked: false },
    { name: "permite continuar a los otros proveedores", age: 60_000, platform: "claude", blocked: false },
  ] as const) {
    Deno.test(scenario.name, async () => {
      const now = Date.parse("2026-12-19T22:38:00Z");
      const row: Record<string, string> = { id: "test", platform: "chatgpt", source: "api", error_message: INSUFFICIENT_QUOTA, claimed_at: new Date(now - scenario.age).toISOString() };
      let matches = true;
      const query = {
        select: () => query, limit: () => query,
        eq: (field: string, value: string) => { matches &&= row[field] === value; return query; },
        gte: (field: string, value: string) => { matches &&= row[field] >= value; return query; },
        maybeSingle: async () => ({ data: matches ? { id: row.id } : null, error: null }),
      };
      const client = { from: () => query } as unknown as SupabaseClient;
      check(await quotaBlocked(client, scenario.platform, now) === scenario.blocked);
    });
  }
} else Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid body", fields: parsed.error.flatten().fieldErrors }, 400);
  const { action, cellId, ticket, platform: onlyPlatform } = parsed.data;

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // Autorización: pase del programador (un solo uso) o administrador verificado con su propio JWT.
  let scheduled = false;
  if (ticket) {
    const { data: ok, error } = await admin.rpc("geo_consume_collect_ticket", { p_ticket: ticket });
    if (error || ok !== true || action !== "collect" || cellId) return json({ error: "forbidden" }, 403);
    scheduled = true;
  } else {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "missing authorization" }, 401);
    const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData?.user) return json({ error: "invalid session" }, 401);
    const { data: isAdmin, error: adminError } = await userClient.rpc("is_allowed_user");
    if (adminError || isAdmin !== true) return json({ error: "forbidden: admin only" }, 403);
  }

  const credentials = Object.fromEntries(COLLECT_PLATFORMS.map((p) => [p, readProviderKey(p)])) as Record<CollectedPlatform, { name: string; value: string } | null>;
  const keys = Object.fromEntries(COLLECT_PLATFORMS.map((p) => [p, Boolean(credentials[p])])) as Record<CollectedPlatform, boolean>;
  const models = Object.fromEntries(COLLECT_PLATFORMS.map((p) => [p, Deno.env.get(PROVIDERS[p].modelEnv) || PROVIDERS[p].defaultModel])) as Record<CollectedPlatform, string>;
  const keyNames = Object.fromEntries(COLLECT_PLATFORMS.map((p) => [p, credentials[p]?.name ?? PROVIDERS[p].keyNames[0]]));
  const { data: month, error: monthError } = await admin.rpc("geo_caracas_month");
  if (monthError || !month) return json({ error: "month unavailable" }, 500);

  if (action === "status") return json({ month, keys, keyNames, models });

  const run = async () => {
    await admin.rpc("geo_open_month");
    // Celdas que quedaron a medias en una ejecución interrumpida vuelven a ser reintentables.
    await admin.from("geo_cells").update({ status: "error", error_message: "Recolección interrumpida antes de recibir respuesta" })
      .eq("status", "collecting").lt("claimed_at", new Date(Date.now() - 15 * 60_000).toISOString());

    const { active, missingKeys } = selectPlatforms(keys, onlyPlatform);
    const summary = { month, missingKeys, attempted: 0, answered: 0, errors: 0, skipped: 0 };
    if (!active.length) return summary;

    let query = admin.from("geo_cells")
      .select("id, platform, attempts, question:geo_questions(prompt)")
      .eq("month", month).in("platform", active).in("status", ["pending", "error"])
      .or("source.is.null,source.eq.api")
      // Preguntas retiradas del posicionamiento: se conservan, pero no se vuelven a consultar.
      .not("question_id", "in", `(${GEO_EXCLUDED_QUESTION_IDS.join(",")})`).order("question_id");
    query = cellId ? query.eq("id", cellId) : query.lt("attempts", MAX_ATTEMPTS);
    const { data: cells, error } = await query;
    if (error) throw error;

    const started = Date.now();
    await Promise.all(active.map(async (platform) => {
      for (const cell of (cells ?? []).filter((c) => c.platform === platform)) {
        if (Date.now() - started > BUDGET_MS) { summary.skipped++; continue; }
        // Persistido por proveedor, entre solicitudes y aun con cellId explícito.
        // Se comprueba antes de cada reserva para observar fallos de otras corridas.
        if (await quotaBlocked(admin, platform)) { summary.skipped++; break; }
        // Reserva atómica: si otra ejecución o una carga manual llegó antes, no se llama a la API.
        const { data: claimed } = await admin.from("geo_cells")
          .update({ status: "collecting", source: "api", claimed_at: new Date().toISOString(), attempts: cell.attempts + 1, error_message: null })
          .eq("id", cell.id).eq("attempts", cell.attempts).in("status", ["pending", "error"])
          .or("source.is.null,source.eq.api").select("id").maybeSingle();
        if (!claimed) { summary.skipped++; continue; }
        summary.attempted++;
        try {
          const prompt = (cell.question as unknown as { prompt: string }).prompt;
          const answer = await CALLERS[platform](credentials[platform]!.value, models[platform], prompt);
          const text = answer.text.trim();
          if (!text) throw new ProviderError({ code: "EMPTY_RESPONSE", category: "respuesta", permanent: true });
          const analysis = analyzeGeoResponse(text);
          const { data: saved } = await admin.from("geo_cells").update({
            status: "answered", source: "api", model: answer.model, response_text: text,
            citations: cleanCitations(answer.citations), collected_at: new Date().toISOString(),
            is_valid: true, brand_mentioned: analysis.brandMentioned, has_order: analysis.hasOrder,
            brand_position: analysis.brandPosition, competitors: analysis.competitors,
            analysis_edited: false, error_message: null,
          }).eq("id", cell.id).eq("status", "collecting").select("id").maybeSingle();
          if (saved) summary.answered++; else summary.skipped++;
        } catch (e) {
          summary.errors++;
          const safe = safeError(e);
          await admin.from("geo_cells").update({ status: "error", error_message: `${safe.code} · ${safe.category}`, claimed_at: new Date().toISOString() })
            .eq("id", cell.id).eq("status", "collecting");
          // Un 429 o un error permanente detiene este proveedor; los demás continúan.
          if (safe.permanent) break;
        }
      }
    }));
    return summary;
  };

  try {
    if (scheduled) {
      // El programador no espera la respuesta: se trabaja en segundo plano.
      // deno-lint-ignore no-explicit-any
      (globalThis as any).EdgeRuntime?.waitUntil(run().catch(() => console.error("geo-collect · COLLECT_ERROR")));
      return json({ accepted: true, month }, 202);
    }
    return json(await run());
  } catch {
    console.error("geo-collect · COLLECT_ERROR");
    return json({ error: "collect failed" }, 500);
  }
});
