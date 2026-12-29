import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  classifySource, countryFromHeaders, isAutomatedAgent, isCollectablePath,
} from "../supabase/functions/_shared/webSource";
import { buildSharePayload, buildViewPayload, privacySignal, withTimezone } from "../src/lib/webCollect";
import { buildUtmUrl, shareHref, sharedArticleUrl, utmSlug } from "../src/lib/utm";
import { aiReferrals, detectSignals, EMPTY_REPORT, providerGaps, type WebReport } from "../src/lib/webPerformance";
import { WEB_REFERENCE } from "../src/data/webReference";
import { safeCampaignQuery } from "../src/lib/analytics";
import { countryFromTimezone } from "../supabase/functions/_shared/tzCountry";

describe("Fuentes de tráfico", () => {
  test("asistentes de IA, buscadores y redes por referente", () => {
    const c = (refHost: string) => classifySource({ refHost });
    expect(c("gemini.google.com")).toMatchObject({ channel: "ia", source: "gemini", landing: true });
    expect(c("chatgpt.com")).toMatchObject({ channel: "ia", source: "chatgpt" });
    expect(c("www.perplexity.ai")).toMatchObject({ channel: "ia", source: "perplexity" });
    expect(c("claude.ai")).toMatchObject({ channel: "ia", source: "claude" });
    expect(c("copilot.microsoft.com")).toMatchObject({ channel: "ia", source: "copilot" });
    expect(c("www.google.com.ve")).toMatchObject({ channel: "buscador", source: "google" });
    expect(c("www.bing.com")).toMatchObject({ channel: "buscador", source: "bing" });
    expect(c("l.instagram.com")).toMatchObject({ channel: "social", source: "instagram" });
    expect(c("t.co")).toMatchObject({ channel: "social", source: "x" });
    expect(c("")).toMatchObject({ channel: "directo", source: "directo", landing: true });
    expect(c("ejemplo.org")).toMatchObject({ channel: "referido", source: "ejemplo.org" });
  });

  test("la navegación interna nunca es una entrada ni lleva campaña", () => {
    for (const refHost of ["-", "www.vacilateesto.com", "vacilateesto.com"]) {
      expect(classifySource({ refHost, utmSource: "instagram", utmCampaign: "x" }))
        .toEqual({ landing: false, channel: "interno", source: "interno", campaign: "" });
    }
  });

  test("UTM: fuente conocida conserva su canal; desconocida va a campañas; valores inválidos se ignoran", () => {
    expect(classifySource({ utmSource: "chatgpt.com" })).toMatchObject({ channel: "ia", source: "chatgpt" });
    expect(classifySource({ utmSource: "whatsapp", utmCampaign: "blog_compartir" }))
      .toEqual({ landing: true, channel: "social", source: "whatsapp", campaign: "blog_compartir" });
    expect(classifySource({ utmSource: "Boletin", utmCampaign: "Enero" }))
      .toEqual({ landing: true, channel: "campana", source: "boletin", campaign: "enero" });
    expect(classifySource({ refHost: "www.google.com", utmSource: "a b@c.com", utmCampaign: "x y" }))
      .toEqual({ landing: true, channel: "buscador", source: "google", campaign: "" });
  });

  test("rutas privadas o con forma extraña no se aceptan; país solo de la red; agentes automáticos", () => {
    expect(isCollectablePath("/blog/historia-de-la-arepa")).toBe(true);
    for (const p of ["/dashboard/admin", "/admin/geo", "/auth", "/blog?x=1", "/a b", "blog", "/x/../dashboard"]) expect(isCollectablePath(p)).toBe(false);
    expect(countryFromHeaders((n) => (n === "cf-ipcountry" ? "ve" : null))).toBe("VE");
    expect(countryFromHeaders((n) => (n === "cf-ipcountry" ? "XX" : null))).toBeNull();
    expect(countryFromHeaders(() => null)).toBeNull();
    expect(isAutomatedAgent("curl/8.5.0")).toBe(true);
    expect(isAutomatedAgent("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBe(true);
    expect(isAutomatedAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")).toBe(false);
  });
});

describe("Avisos del navegador", () => {
  const base = { pathname: "/blog/historia-de-la-arepa", first: true, referrer: "", search: "" };
  test("solo ruta, host del referente y UTM válidos; nada en rutas privadas o desconocidas", () => {
    expect(buildViewPayload({ ...base, referrer: "https://www.google.com/search?q=correo@x.com" }))
      .toEqual({ k: "view", p: "/blog/historia-de-la-arepa", r: "www.google.com" });
    expect(buildViewPayload({ ...base, search: "?utm_source=instagram&utm_medium=social&utm_campaign=enero&email=a@b.co" }))
      .toEqual({ k: "view", p: "/blog/historia-de-la-arepa", r: "", s: "instagram", m: "social", c: "enero" });
    expect(buildViewPayload({ ...base, pathname: "/dashboard/admin" })).toBeNull();
    expect(buildViewPayload({ ...base, pathname: "/no-existe" })).toBeNull();
  });
  test("vistas siguientes, recargas y llegadas desde el propio sitio no son entradas ni llevan UTM", () => {
    const internal = { k: "view", p: "/blog/historia-de-la-arepa", r: "-" };
    expect(buildViewPayload({ ...base, first: false, search: "?utm_source=x" })).toEqual(internal);
    expect(buildViewPayload({ ...base, navigationType: "reload", referrer: "https://www.google.com/" })).toEqual(internal);
    expect(buildViewPayload({ ...base, referrer: "https://www.vacilateesto.com/blog" })).toEqual(internal);
  });
  test("compartir y señales de privacidad", () => {
    expect(buildSharePayload("/blog/historia-de-la-arepa/", "whatsapp")).toEqual({ k: "share", p: "/blog/historia-de-la-arepa", n: "whatsapp" });
    expect(buildSharePayload("/dashboard", "x")).toBeNull();
    expect(privacySignal({ globalPrivacyControl: true })).toBe(true);
    expect(privacySignal({ doNotTrack: "1" })).toBe(true);
    expect(privacySignal({ doNotTrack: "0" })).toBe(false);
  });
  test("país estimado por zona horaria solo cuando la zona es reconocible", () => {
    expect(withTimezone({ k: "view", p: "/blog", r: "" }, "America/Caracas")).toEqual({ k: "view", p: "/blog", r: "", z: "America/Caracas" });
    expect(withTimezone({ k: "view", p: "/blog", r: "" }, "x y<script>")).toEqual({ k: "view", p: "/blog", r: "" });
    expect(countryFromTimezone("America/Caracas")).toBe("VE");
    expect(countryFromTimezone("Asia/Shanghai")).toBe("CN");
    expect(countryFromTimezone("America/New_York")).toBe("US");
    expect(countryFromTimezone("UTC")).toBeNull();
    expect(countryFromTimezone("constructor")).toBeNull();
  });
});

describe("Enlaces con UTM y compartir", () => {
  test("genera enlaces válidos solo para páginas públicas del sitio", () => {
    expect(buildUtmUrl({ path: "/blog", source: "Boletín", medium: "Email", campaign: "Enero 2027" }))
      .toEqual({ ok: true, url: "https://www.vacilateesto.com/blog?utm_source=boletin&utm_medium=email&utm_campaign=enero_2027" });
    expect(buildUtmUrl({ path: "https://vacilateesto.com/biblioteca/", source: "x", medium: "social", campaign: "c", content: "A" }))
      .toEqual({ ok: true, url: "https://www.vacilateesto.com/biblioteca?utm_source=x&utm_medium=social&utm_campaign=c&utm_content=a" });
    expect(buildUtmUrl({ path: "/dashboard/admin", source: "x", medium: "y", campaign: "z" }).ok).toBe(false);
    expect(buildUtmUrl({ path: "https://otro.com/blog", source: "x", medium: "y", campaign: "z" }).ok).toBe(false);
    expect(buildUtmUrl({ path: "/blog", source: "", medium: "y", campaign: "z" }).ok).toBe(false);
    expect(utmSlug("  Año Nuevo / ¡Ya! ")).toBe("ano_nuevo_ya");
  });
  test("lo compartido lleva la red como fuente y pasa los filtros de medición existentes", () => {
    for (const n of ["whatsapp", "x", "facebook", "linkedin", "telegram", "enlace"] as const) {
      const u = new URL(sharedArticleUrl("/blog/historia-de-la-arepa", n));
      expect(u.origin + u.pathname).toBe("https://www.vacilateesto.com/blog/historia-de-la-arepa");
      expect(u.searchParams.get("utm_source")).toBe(n);
      expect(u.searchParams.get("utm_campaign")).toBe("blog_compartir");
      expect(safeCampaignQuery(u.search)).toBe(true);
    }
    expect(shareHref("x", "/blog/a", "Título & más")).toContain("text=T%C3%ADtulo%20%26%20m%C3%A1s");
    expect(decodeURIComponent(shareHref("facebook", "/blog/a", "t").split("u=")[1])).toBe(sharedArticleUrl("/blog/a", "facebook"));
  });
  test("ningún enlace interno del código lleva UTM", () => {
    const out = Bun.spawnSync(["rg", "-l", "(to|href)=[\"'{`]+/[^\"'`]*utm_", "src"]).stdout.toString().trim();
    expect(out).toBe("");
  });
});

describe("Panel", () => {
  const report = (o: Partial<WebReport>): WebReport => ({ ...EMPTY_REPORT, ...o });
  test("los cinco asistentes aparecen siempre", () => {
    const r = report({ sources: [{ channel: "ia", source: "gemini", landings: 3 }, { channel: "buscador", source: "google", landings: 9 }] });
    expect(aiReferrals(r)).toEqual([
      { source: "gemini", landings: 3 }, { source: "chatgpt", landings: 0 }, { source: "perplexity", landings: 0 },
      { source: "claude", landings: 0 }, { source: "copilot", landings: 0 },
    ]);
  });
  test("señales: pico diario, país casi todo directo y vistas automatizadas; sin datos no hay señales", () => {
    expect(detectSignals(EMPTY_REPORT)).toEqual([]);
    const by_day = [10, 12, 11, 9, 10, 13, 90].map((views, i) => ({ day: `2027-01-0${i + 1}`, views, landings: views, bot: 0 }));
    const r = report({
      totals: { views: 155, landings: 100, shares: 0, bot_views: 40 }, by_day,
      countries: [
        { country: "CN", views: 60, landings: 50, direct_landings: 49 },
        { country: "VE", views: 60, landings: 40, direct_landings: 10 },
      ],
    });
    expect(detectSignals(r).map((s) => s.id)).toEqual(["pico-2027-01-07", "pais-CN", "automatizado"]);
    const quiet = report({ totals: { views: 20, landings: 10, shares: 0, bot_views: 1 }, by_day: by_day.slice(0, 6), countries: [{ country: "VE", views: 20, landings: 10, direct_landings: 10 }] });
    expect(detectSignals(quiet)).toEqual([]);
  });
  test("referencia histórica: cifras exactas por proveedor, sin mezclar", () => {
    const { metricool, lovable } = WEB_REFERENCE;
    expect(metricool.totals.map((t) => t.value)).toEqual([983, 864, 763]);
    expect(metricool.countries.map((c) => [c.code, c.value])).toEqual([["CN", 372], ["US", 175], ["VE", 125]]);
    expect(metricool.accesses.map((a) => a.value)).toEqual([755, 192, 9, 9, 8, 3, 1, 1, 2]);
    expect(metricool.accesses.reduce((s, a) => s + a.value, 0)).toBe(metricool.accessesTotal);
    expect(metricool.accessesTotal).toBe(980);
    expect(lovable.totals).toEqual([{ label: "Visitantes", value: 1824 }]);
    expect(lovable.countries.map((c) => [c.code, c.value])).toEqual([["CN", 51], ["US", 1016], ["VE", 165]]);
    expect(lovable.accesses).toEqual([{ source: "Gemini", value: 3 }]);
    expect(providerGaps(metricool, lovable).map((g) => [g.code, g.higher])).toEqual([["CN", "Metricool"], ["US", "Lovable Analytics"]]);
  });
  test("la portada conserva ambas verificaciones de Google", () => {
    const html = readFileSync("index.html", "utf8");
    expect(html).toContain('<meta name="google-site-verification" content="vkaqkk3XVMEHh3RBR6o5tMEfYvbrWKQaWTaza0ZIOdc" />');
    expect(html).toContain('<meta name="google-site-verification" content="AySS-q1sRqmLy_DDAZcpkQbcM6TwkIl9JNwUg1nqrvw" />');
  });
});
