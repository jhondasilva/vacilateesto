// Monitor GEO: recolección por API oficial con búsqueda web, solo para el mes en curso (Caracas).
// Acceso: administrador verificado (JWT + is_allowed_user) o pase de un solo uso del programador.
// Nunca sobrescribe respuestas existentes ni celdas cargadas a mano, y no llama a ninguna
// plataforma cuya clave de servidor no exista.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { analyzeGeoResponse, GEO_PLATFORMS, type GeoCitation, type GeoPlatform } from "../_shared/geoAnalysis.ts";

const PROVIDERS: Record<GeoPlatform, { keyName: string; modelEnv: string; defaultModel: string }> = {
  chatgpt: { keyName: "OPENAI_API_KEY", modelEnv: "GEO_OPENAI_MODEL", defaultModel: "gpt-4.1" },
  gemini: { keyName: "GEMINI_API_KEY", modelEnv: "GEO_GEMINI_MODEL", defaultModel: "gemini-2.5-flash" },
  claude: { keyName: "ANTHROPIC_API_KEY", modelEnv: "GEO_ANTHROPIC_MODEL", defaultModel: "claude-sonnet-4-5" },
  perplexity: { keyName: "PERPLEXITY_API_KEY", modelEnv: "GEO_PERPLEXITY_MODEL", defaultModel: "sonar" },
};
const MAX_ATTEMPTS = 5;
const BUDGET_MS = 100_000;
const CALL_TIMEOUT_MS = 60_000;

const Body = z.object({
  action: z.enum(["status", "collect"]),
  cellId: z.string().uuid().optional(),
  ticket: z.string().uuid().optional(),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

type Answer = { text: string; citations: GeoCitation[]; model: string };

async function post(url: string, headers: Record<string, string>, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
  });
  const raw = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${raw.slice(0, 300)}`);
  return JSON.parse(raw);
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

const CALLERS: Record<GeoPlatform, (key: string, model: string, prompt: string) => Promise<Answer>> = {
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
    const text = data.choices?.[0]?.message?.content ?? "";
    const citations: GeoCitation[] = Array.isArray(data.search_results) && data.search_results.length
      ? data.search_results.map((r: { url: string; title?: string }) => ({ url: r.url, title: r.title }))
      : (data.citations ?? []).map((url: string) => ({ url }));
    return { text, citations, model: data.model ?? model };
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid body", fields: parsed.error.flatten().fieldErrors }, 400);
  const { action, cellId, ticket } = parsed.data;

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

  const keys = Object.fromEntries(GEO_PLATFORMS.map((p) => [p, Boolean(Deno.env.get(PROVIDERS[p].keyName))])) as Record<GeoPlatform, boolean>;
  const models = Object.fromEntries(GEO_PLATFORMS.map((p) => [p, Deno.env.get(PROVIDERS[p].modelEnv) || PROVIDERS[p].defaultModel])) as Record<GeoPlatform, string>;
  const keyNames = Object.fromEntries(GEO_PLATFORMS.map((p) => [p, PROVIDERS[p].keyName]));
  const { data: month, error: monthError } = await admin.rpc("geo_caracas_month");
  if (monthError || !month) return json({ error: "month unavailable" }, 500);

  if (action === "status") return json({ month, keys, keyNames, models });

  const run = async () => {
    await admin.rpc("geo_open_month");
    // Celdas que quedaron a medias en una ejecución interrumpida vuelven a ser reintentables.
    await admin.from("geo_cells").update({ status: "error", error_message: "Recolección interrumpida antes de recibir respuesta" })
      .eq("status", "collecting").lt("claimed_at", new Date(Date.now() - 15 * 60_000).toISOString());

    const active = GEO_PLATFORMS.filter((p) => keys[p]);
    const missingKeys = GEO_PLATFORMS.filter((p) => !keys[p]);
    const summary = { month, missingKeys, attempted: 0, answered: 0, errors: 0, skipped: 0 };
    if (!active.length) return summary;

    let query = admin.from("geo_cells")
      .select("id, platform, attempts, question:geo_questions(prompt)")
      .eq("month", month).in("platform", active).in("status", ["pending", "error"])
      .or("source.is.null,source.eq.api").order("question_id");
    query = cellId ? query.eq("id", cellId) : query.lt("attempts", MAX_ATTEMPTS);
    const { data: cells, error } = await query;
    if (error) throw error;

    const started = Date.now();
    await Promise.all(active.map(async (platform) => {
      for (const cell of (cells ?? []).filter((c) => c.platform === platform)) {
        if (Date.now() - started > BUDGET_MS) { summary.skipped++; continue; }
        // Reserva atómica: si otra ejecución o una carga manual llegó antes, no se llama a la API.
        const { data: claimed } = await admin.from("geo_cells")
          .update({ status: "collecting", source: "api", claimed_at: new Date().toISOString(), attempts: cell.attempts + 1, error_message: null })
          .eq("id", cell.id).eq("attempts", cell.attempts).in("status", ["pending", "error"])
          .or("source.is.null,source.eq.api").select("id").maybeSingle();
        if (!claimed) { summary.skipped++; continue; }
        summary.attempted++;
        try {
          const prompt = (cell.question as unknown as { prompt: string }).prompt;
          const answer = await CALLERS[platform](Deno.env.get(PROVIDERS[platform].keyName)!, models[platform], prompt);
          const text = answer.text.trim();
          if (!text) throw new Error("La API devolvió una respuesta vacía");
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
          const message = (e instanceof Error ? e.message : String(e)).slice(0, 500);
          await admin.from("geo_cells").update({ status: "error", error_message: message })
            .eq("id", cell.id).eq("status", "collecting");
        }
      }
    }));
    return summary;
  };

  try {
    if (scheduled) {
      // El programador no espera la respuesta: se trabaja en segundo plano.
      // deno-lint-ignore no-explicit-any
      (globalThis as any).EdgeRuntime?.waitUntil(run().catch((e) => console.error("geo-collect", e instanceof Error ? e.message : e)));
      return json({ accepted: true, month }, 202);
    }
    return json(await run());
  } catch (e) {
    console.error("geo-collect", e instanceof Error ? e.message : e);
    return json({ error: "collect failed" }, 500);
  }
});
