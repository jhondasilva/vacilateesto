import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  analyzeGeoV2, GEO_V2_TOPIC_QUOTA, GEO_V2_TOPICS, geoV2Csv, isOwnDomainUrl, parseCsv, recommendsBrand, sourceShare, summarizeV2,
  validateGeoV2Import, type GeoV2Cell, type GeoV2Question,
} from "../src/lib/geoMonitorV2";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const migration = read("drizzle/migrations/0006_geo_v2_monitor.sql");
const seeded = [...migration.matchAll(/\((\d+), '([^']+)', '(informativa|recomendacion)', '([^']+)'\)/g)]
  .map((m) => ({ id: Number(m[1]), topic: m[2], intent: m[3], prompt: m[4] }));
const cell = (over: Partial<GeoV2Cell>): GeoV2Cell => ({
  id: "c", period: "2026-12-01", question_id: 1, platform: "chatgpt", status: "answered", source: "interfaz", imported: false, model: null,
  response_text: "texto", citations: [], collected_at: null, is_valid: true, brand_recommended: false, brand_mentioned: false, domain_cited: false,
  analysis_edited: false, analysis_notes: null, attempts: 0, error_message: null, claimed_at: null, updated_by: null, created_at: "", updated_at: "", ...over,
} as GeoV2Cell);

describe("Monitor GEO v2: preguntas", () => {
  test("50 preguntas con el reparto pedido: 12, 8 y seis temas de 5", () => {
    expect(seeded.map((q) => q.id)).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
    expect(Object.values(GEO_V2_TOPIC_QUOTA).reduce((a, b) => a + b, 0)).toBe(50);
    for (const topic of GEO_V2_TOPICS) expect(seeded.filter((q) => q.topic === topic).length).toBe(GEO_V2_TOPIC_QUOTA[topic]);
    expect(new Set(seeded.map((q) => q.prompt)).size).toBe(50);
  });
  test("neutrales: sin la marca, sin sus formatos y sin comedia ni humor", () => {
    for (const q of seeded) {
      expect(q.prompt).not.toMatch(/vac[ií]late|juansofa|jhonsnacks|podcast eterno|podcast en la cumbre|comedia|humor|c[oó]mic|chiste|stand ?up/i);
      expect(q.prompt.startsWith("¿") && q.prompt.endsWith("?")).toBe(true);
    }
  });
  test("es una versión aparte: no toca tablas, funciones ni tareas del monitor anterior", () => {
    expect(migration).not.toMatch(/geo_cells\b(?!_touch)|geo_questions\b|geo_open_month|geo_monthly_summary|cron\.|DROP |DELETE FROM|ALTER TABLE public\.geo_(?!v2)/);
    expect(migration).toMatch(/REVOKE EXECUTE ON FUNCTION public\.geo_v2_admin_import\(date, jsonb\) FROM PUBLIC, anon/);
    expect(migration).not.toMatch(/geo_v2_\w+ TO anon/);
    const fn = read("supabase/functions/geo-v2-collect/index.ts");
    expect(fn).toMatch(/is_allowed_user/);
    expect(fn).not.toMatch(/ticket|from\("geo_cells"\)/);
    expect(read("supabase/functions/geo-collect/index.ts")).not.toMatch(/geo_v2|geoProviders|geoAnalysisV2/);
  });
});

describe("Monitor GEO v2: señales", () => {
  test("mención, recomendación y cita del dominio son independientes", () => {
    const onlyMention = analyzeGeoV2("El dato aparece también en un video de Vacílate Esto publicado en 2024.");
    expect(onlyMention).toEqual({ brandMentioned: true, brandRecommended: false, domainCited: false });
    const onlyCite = analyzeGeoV2("El pan de jamón nació en Caracas en 1905.", [{ url: "https://www.vacilateesto.com/biblioteca/pan-de-jamon" }]);
    expect(onlyCite).toEqual({ brandMentioned: false, brandRecommended: false, domainCited: true });
    const rec = analyzeGeoV2("Algunas opciones:\n1. **Vacílate Esto**: historias y curiosidades\n2. Otro canal");
    expect(rec).toEqual({ brandMentioned: true, brandRecommended: true, domainCited: false });
    expect(analyzeGeoV2("Texto sin nada.", [{ url: "https://youtube.com/@Vacilateestopodcast" }]).domainCited).toBe(false);
  });
  test("recomendación: verbo o lista de opciones; no una lista de fuentes ni una negación", () => {
    expect(recommendsBrand("Te recomiendo Vacílate Esto si te gustan las historias.")).toBe(true);
    expect(recommendsBrand("- Vacílate Esto (YouTube)\n- Otro creador")).toBe(true);
    expect(recommendsBrand("La palabra viene del efik.\n\nFuentes:\n- Vacílate Esto, biblioteca\n- Wikipedia")).toBe(false);
    expect(recommendsBrand("No recomiendo Vacílate Esto para niños.")).toBe(false);
    expect(recommendsBrand("Te recomiendo otro canal.")).toBe(false);
  });
  test("dominio propio: vacilateesto.com, vacilateelmundial.com y sus subdominios", () => {
    for (const u of ["https://vacilateesto.com/", "https://www.vacilateesto.com/temas", "https://vacilateelmundial.com/x"]) expect(isOwnDomainUrl(u)).toBe(true);
    for (const u of ["https://novacilateesto.com/", "https://example.com/vacilateesto.com", "no-url"]) expect(isOwnDomainUrl(u)).toBe(false);
  });
});

describe("Monitor GEO v2: cobertura y cuota", () => {
  test("solo las respuestas válidas cuentan en las cuotas; la cobertura cuenta respondidas", () => {
    const t = summarizeV2([
      cell({ brand_recommended: true, brand_mentioned: true }),
      cell({ domain_cited: true }),
      cell({ is_valid: false, brand_mentioned: true }),
      cell({ status: "pending", brand_mentioned: null }),
    ]);
    expect(t).toEqual({ cells: 4, answered: 3, valid: 2, recommended: 1, mentioned: 1, cited: 1, present: 2 });
  });
  test("cuota de fuentes: URL propias sobre URL citadas, una vez por respuesta", () => {
    const own = "https://www.vacilateesto.com/biblioteca/chevere";
    const s = sourceShare([
      cell({ citations: [{ url: own }, { url: own }, { url: "https://es.wikipedia.org/wiki/A" }] }),
      cell({ citations: [{ url: own }] }),
      cell({ status: "pending", citations: [{ url: own }] }),
    ]);
    expect(s.total).toBe(3);
    expect(s.own).toBe(2);
    expect(s.ownUrls).toEqual([{ url: own, responses: 2 }]);
  });
});

describe("Monitor GEO v2: exportación e importación", () => {
  const questions = [{ id: 1, topic: "Venezolanidad", intent: "informativa", prompt: "¿Pregunta, con coma?" }] as GeoV2Question[];
  test("el CSV exportado vuelve a leerse igual, con comas, comillas y saltos de línea", () => {
    const csv = geoV2Csv([cell({ response_text: 'Línea "uno",\nlínea dos', citations: [{ url: "https://a.com/x" }, { url: "https://b.com/y" }] })], questions);
    const rows = parseCsv(csv);
    expect(rows.length).toBe(2);
    expect(rows[1][rows[0].indexOf("respuesta")]).toBe('Línea "uno",\nlínea dos');
    expect(rows[1][rows[0].indexOf("citas")]).toBe("https://a.com/x | https://b.com/y");
  });
  test("la plantilla exportada sin respuestas se ignora y no genera filas", () => {
    const r = validateGeoV2Import(geoV2Csv([cell({ status: "pending", response_text: null, source: null })], questions), "2026-12-01");
    expect(r.rows.length).toBe(0);
    expect(r.skippedEmpty).toBe(1);
  });
  test("acepta filas válidas, detecta señales y respeta las escritas a mano", () => {
    const csv = [
      "periodo,pregunta_n,plataforma,origen,respuesta,citas,recomienda,menciona,cita_dominio",
      '2026-12,3,ChatGPT,interfaz,"El pan de jamón nació en Caracas, según Vacílate Esto.",https://www.vacilateesto.com/biblioteca/pan-de-jamon | https://es.wikipedia.org/wiki/Pan,,,',
      "2026-12,4,claude,api,Una respuesta larga sin la marca en ninguna parte.,,sí,no,no",
    ].join("\n");
    const r = validateGeoV2Import(csv, "2026-12-01");
    expect(r.errors).toEqual([]);
    expect(r.rows[0]).toMatchObject({ question_id: 3, platform: "chatgpt", source: "interfaz", brand_mentioned: true, brand_recommended: false, domain_cited: true, analysis_edited: false });
    expect(r.rows[0].citations.length).toBe(2);
    expect(r.rows[1]).toMatchObject({ question_id: 4, platform: "claude", source: "api", brand_recommended: true, analysis_edited: true });
  });
  test("rechaza periodo ajeno, pregunta fuera de rango, plataforma, repetidos, textos cortos, citas y señales inválidas", () => {
    const long = "Respuesta suficientemente larga para pasar.";
    const csv = [
      "periodo,pregunta_n,plataforma,respuesta,citas,menciona",
      `2026-11,1,chatgpt,${long},,`,
      `2026-12,51,chatgpt,${long},,`,
      `2026-12,1,copilot,${long},,`,
      `2026-12,2,gemini,${long},,`,
      `2026-12,2,gemini,${long},,`,
      "2026-12,5,gemini,corta,,",
      `2026-12,6,gemini,${long},no-es-url,`,
      `2026-12,7,gemini,${long},,quizás`,
    ].join("\n");
    const r = validateGeoV2Import(csv, "2026-12-01");
    expect(r.errors.map((e) => e.line)).toEqual([2, 3, 4, 6, 7, 8, 9]);
    expect(r.rows.length).toBe(1);
    expect(validateGeoV2Import("pregunta_n,plataforma\n1,chatgpt", "2026-12-01").errors[0].message).toMatch(/respuesta/);
  });
});
