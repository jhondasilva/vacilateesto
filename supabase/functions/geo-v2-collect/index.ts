// Monitor GEO v2: recolección por API oficial, solo a petición de un administrador verificado.
// No tiene tarea programada ni pases: nada se consulta sin que un administrador lo pida.
// Cada llamada trabaja una sola plataforma, solo celdas pendientes del periodo en curso (Caracas),
// y nunca sobrescribe respuestas guardadas ni celdas cargadas o importadas a mano.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { GEO_PLATFORMS, type GeoPlatform } from "../_shared/geoAnalysis.ts";
import { analyzeGeoV2 } from "../_shared/geoAnalysisV2.ts";
import { cleanCitations, GEO_CALLERS, GEO_PROVIDERS, ProviderError, readProviderKey, safeError } from "../_shared/geoProviders.ts";

const MAX_ATTEMPTS = 3;
const BUDGET_MS = 100_000;
const MAX_CELLS_PER_CALL = 15;

const Body = z.object({
  action: z.enum(["status", "collect"]),
  platform: z.enum(GEO_PLATFORMS).optional(),
  cellId: z.string().uuid().optional(),
});
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid body", fields: parsed.error.flatten().fieldErrors }, 400);
  const { action, platform, cellId } = parsed.data;

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "missing authorization" }, 401);
  const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData?.user) return json({ error: "invalid session" }, 401);
  const { data: isAdmin, error: adminError } = await userClient.rpc("is_allowed_user");
  if (adminError || isAdmin !== true) return json({ error: "forbidden: admin only" }, 403);

  const admin = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const env = (name: string) => Deno.env.get(name);
  const keys = Object.fromEntries(GEO_PLATFORMS.map((p) => [p, Boolean(readProviderKey(p, env))])) as Record<GeoPlatform, boolean>;
  const models = Object.fromEntries(GEO_PLATFORMS.map((p) => [p, env(GEO_PROVIDERS[p].modelEnv) || GEO_PROVIDERS[p].defaultModel])) as Record<GeoPlatform, string>;
  const { data: period, error: periodError } = await admin.rpc("geo_caracas_month");
  if (periodError || !period) return json({ error: "period unavailable" }, 500);
  if (action === "status") return json({ period, keys, models });

  if (!platform) return json({ error: "invalid body", fields: { platform: ["Indica una sola plataforma por llamada"] } }, 400);
  const credential = readProviderKey(platform, env);
  const summary = { period, platform, attempted: 0, answered: 0, errors: 0, skipped: 0, stopped: null as string | null };
  if (!credential) return json({ ...summary, stopped: "sin clave" });

  try {
    let query = admin.from("geo_v2_cells")
      .select("id, attempts, question:geo_v2_questions(prompt)")
      .eq("period", period).eq("platform", platform).in("status", ["pending", "error"])
      .eq("imported", false).or("source.is.null,source.eq.api").order("question_id").limit(MAX_CELLS_PER_CALL);
    query = cellId ? query.eq("id", cellId) : query.lt("attempts", MAX_ATTEMPTS);
    const { data: cells, error } = await query;
    if (error) throw error;

    const started = Date.now();
    for (const cell of cells ?? []) {
      if (Date.now() - started > BUDGET_MS) { summary.skipped++; continue; }
      // Reserva atómica: si otra corrida o una carga manual llegó antes, no se llama a la API.
      const { data: claimed } = await admin.from("geo_v2_cells")
        .update({ status: "collecting", source: "api", claimed_at: new Date().toISOString(), attempts: cell.attempts + 1, error_message: null })
        .eq("id", cell.id).eq("attempts", cell.attempts).in("status", ["pending", "error"]).eq("imported", false)
        .or("source.is.null,source.eq.api").select("id").maybeSingle();
      if (!claimed) { summary.skipped++; continue; }
      summary.attempted++;
      try {
        const prompt = (cell.question as unknown as { prompt: string }).prompt;
        const answer = await GEO_CALLERS[platform](credential.value, models[platform], prompt);
        const text = answer.text.trim();
        if (!text) throw new ProviderError({ code: "EMPTY_RESPONSE", category: "respuesta", permanent: true });
        const citations = cleanCitations(answer.citations);
        const a = analyzeGeoV2(text, citations);
        const { data: saved } = await admin.from("geo_v2_cells").update({
          status: "answered", source: "api", model: answer.model, response_text: text, citations,
          collected_at: new Date().toISOString(), is_valid: true, brand_mentioned: a.brandMentioned,
          brand_recommended: a.brandRecommended, domain_cited: a.domainCited, analysis_edited: false, error_message: null,
        }).eq("id", cell.id).eq("status", "collecting").select("id").maybeSingle();
        if (saved) summary.answered++; else summary.skipped++;
      } catch (e) {
        summary.errors++;
        const safe = safeError(e);
        await admin.from("geo_v2_cells").update({ status: "error", error_message: `${safe.code} · ${safe.category}`, claimed_at: new Date().toISOString() })
          .eq("id", cell.id).eq("status", "collecting");
        // Un error permanente (saldo, cuota, clave, modelo) detiene la corrida: no se repite la misma falla.
        if (safe.permanent) { summary.stopped = `${safe.code} · ${safe.category}`; break; }
      }
    }
    return json(summary);
  } catch {
    console.error("geo-v2-collect · COLLECT_ERROR");
    return json({ error: "collect failed" }, 500);
  }
});
