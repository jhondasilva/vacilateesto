// Medición propia y agregada del sitio público. Solo suma contadores por día:
// no lee ni guarda IP, no usa cookies ni identificadores y no registra el cuerpo.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import {
  classifySource, countryFromHeaders, isAutomatedAgent, isCollectablePath,
  SHARE_NETWORKS, SITE_HOSTS, UTM_VALUE,
} from "../_shared/webSource.ts";
import { countryFromTimezone } from "../_shared/tzCountry.ts";

const utm = z.string().regex(UTM_VALUE).optional();
const Body = z.discriminatedUnion("k", [
  z.object({
    k: z.literal("view"),
    p: z.string().max(160).refine(isCollectablePath),
    r: z.string().max(100).regex(/^(-|[A-Za-z0-9.-]*)$/).optional(),
    s: utm, m: utm, c: utm,
    z: z.string().max(64).regex(/^[A-Za-z0-9_+\-/]+$/).optional(),
  }).strict(),
  z.object({
    k: z.literal("share"),
    p: z.string().max(160).refine(isCollectablePath),
    n: z.enum(SHARE_NETWORKS),
    z: z.string().max(64).regex(/^[A-Za-z0-9_+\-/]+$/).optional(),
  }).strict(),
]);

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "method" });

  // Solo el sitio de producción: vistas previas y otros orígenes quedan fuera.
  let originHost = "";
  try { originHost = new URL(req.headers.get("origin") ?? "").hostname.toLowerCase(); } catch { /* sin origen */ }
  if (!SITE_HOSTS.includes(originHost)) return json(403, { error: "origin" });
  // Señales de privacidad del navegador: no se mide.
  if (req.headers.get("sec-gpc") === "1" || req.headers.get("dnt") === "1") return json(200, { ok: true, counted: false });

  const raw = await req.text();
  if (raw.length > 1024) return json(400, { error: "size" });
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return json(400, { error: "json" }); }
  const parsed = Body.safeParse(data);
  if (!parsed.success) return json(400, { error: parsed.error.flatten().fieldErrors });
  const b = parsed.data;

  // País: el que informe la red; si no, estimado por la zona horaria del dispositivo.
  const country = countryFromHeaders((n) => req.headers.get(n)) ?? countryFromTimezone(b.z) ?? "ZZ";
  const bot = isAutomatedAgent(req.headers.get("user-agent"));
  const row = b.k === "view"
    ? (() => {
        const s = classifySource({ refHost: b.r ?? "", utmSource: b.s, utmMedium: b.m, utmCampaign: b.c });
        return { p_kind: "view", p_path: b.p, p_landing: s.landing, p_channel: s.channel, p_source: s.source, p_campaign: s.campaign };
      })()
    : { p_kind: "share", p_path: b.p, p_landing: false, p_channel: "compartir", p_source: b.n, p_campaign: "" };

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { error } = await db.rpc("web_stats_record", { ...row, p_country: country, p_bot: bot });
  if (error) {
    console.error("web-collect: registro fallido", error.code);
    return json(500, { error: "store" });
  }
  return json(200, { ok: true, counted: true });
});
