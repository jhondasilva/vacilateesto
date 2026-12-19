import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  analyzeGeoResponse, GEO_EXCLUDED_QUESTION_IDS, GEO_PLATFORMS, geoCsv, geoPct, isOwnProperty, isScoredQuestion, mentionsBrand, parseCitations, sourcesByPlatform, splitScoredCells, summarizeCells, topCompetitors,
  type GeoCell, type GeoQuestion,
} from "../src/lib/geoMonitor";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const cell = (over: Partial<GeoCell>): GeoCell => ({
  id: "c", month: "2026-12-01", question_id: 1, platform: "chatgpt", status: "answered", source: "interfaz", model: null,
  response_text: "texto", citations: [], collected_at: "2026-12-19T12:00:00Z", is_valid: true, brand_mentioned: false, has_order: false,
  brand_position: null, competitors: [], analysis_edited: false, analysis_notes: null, attempts: 0, error_message: null, claimed_at: null,
  updated_by: null, created_at: "", updated_at: "", ...over,
} as GeoCell);

describe("Monitor GEO: detección", () => {
  test("la marca se detecta normalizada, sin tildes ni mayúsculas", () => {
    for (const t of ["Vacílate Esto", "VACILATE ESTO podcast", "vacilateesto.com", "«Vacílate  Esto»"]) expect(mentionsBrand(t)).toBe(true);
    for (const t of ["Vacila con esto", "Escuela de Nada", "vacilate"]) expect(mentionsBrand(t)).toBe(false);
  });

  test("posición solo cuando la respuesta tiene orden", () => {
    const ordered = analyzeGeoResponse("Estos son:\n1. **Escuela de Nada** – comedia\n2. **Vacílate Esto**: entrevistas\n3. El Cuartico - humor\n\nEn resumen, Vacílate Esto destaca.");
    expect(ordered).toEqual({ brandMentioned: true, hasOrder: true, brandPosition: 2, competitors: ["Escuela de Nada", "El Cuartico"] });
    const bullets = analyzeGeoResponse("- **Vacílate Esto**: entrevistas\n- **Ni Me Ladilles**: humor\n- Disponible en Spotify");
    expect(bullets).toEqual({ brandMentioned: true, hasOrder: false, brandPosition: null, competitors: ["Ni Me Ladilles"] });
    const prose = analyzeGeoResponse("1. Escuela de Nada\n2. A Medias\n\nTambién existe Vacílate Esto.");
    expect(prose.brandPosition).toBeNull();
    expect(prose.brandMentioned).toBe(true);
  });

  test("propiedades propias nunca cuentan como competidores", () => {
    for (const own of ["Vacílate Esto Podcast", "Podcast en la Cumbre", "El Podcast Eterno", "Guerra de Comerciales"]) expect(isOwnProperty(own)).toBe(true);
    expect(isOwnProperty("Escuela de Nada")).toBe(false);
    expect(analyzeGeoResponse("1. Podcast en la Cumbre\n2. Escuela de Nada").competitors).toEqual(["Escuela de Nada"]);
  });

  test("nombres conocidos de una sola palabra no se buscan en prosa", () => {
    const a = analyzeGeoResponse("Hay muchos podcasts venezolanos; destaca Escuela de Nada.", ["Venezolanos", "Escuela de Nada"]);
    expect(a.competitors).toEqual(["Escuela de Nada"]);
  });

  test("las citas son solo URL reales presentes en el texto", () => {
    expect(parseCitations("Fuente: https://www.vacilateesto.com/historia. Otra (https://example.com/a?b=1), repetida https://example.com/a?b=1 y texto sin enlace ejemplo.com"))
      .toEqual([{ url: "https://www.vacilateesto.com/historia" }, { url: "https://example.com/a?b=1" }]);
    expect(parseCitations("sin enlaces")).toEqual([]);
  });
});

describe("Monitor GEO: indicadores", () => {
  const cells = [
    cell({ brand_mentioned: true, has_order: true, brand_position: 1, competitors: ["Escuela de Nada", "escuela de nada podcast", "El Cuartico"] }),
    cell({ platform: "gemini", brand_mentioned: true, has_order: true, brand_position: 3, competitors: ["Escuela de Nada"], citations: [{ url: "https://a.com/x" }, { url: "https://a.com/x" }] }),
    cell({ platform: "claude", brand_mentioned: true, has_order: false, competitors: ["Vacílate Esto", "Podcast Eterno"] }),
    cell({ platform: "claude", brand_mentioned: false, has_order: true, competitors: ["El Cuartico"] }),
    cell({ platform: "perplexity", is_valid: false, brand_mentioned: true, has_order: true, brand_position: 1, competitors: ["Escuela de Nada"] }),
    cell({ platform: "perplexity", status: "pending", source: null, response_text: null }),
    cell({ platform: "perplexity", status: "error", source: "api", response_text: null, error_message: "HTTP 500" }),
  ];

  test("menciones sobre respuestas válidas; primera posición y top 3 solo con orden", () => {
    const t = summarizeCells(cells);
    expect(t).toEqual({ cells: 7, answered: 5, valid: 4, mentions: 3, ordered: 3, first: 1, top3: 2 });
    expect(geoPct(t.mentions, t.valid)).toBe(75);
    expect(geoPct(0, 0)).toBeNull();
  });

  test("competidores por respuestas distintas, sin propios ni respuestas inválidas", () => {
    expect(topCompetitors(cells)).toEqual([
      { name: "El Cuartico", responses: 2, platforms: ["chatgpt", "claude"] },
      { name: "Escuela de Nada", responses: 2, platforms: ["chatgpt", "gemini"] },
    ]);
    expect(topCompetitors(Array.from({ length: 12 }, (_, i) => cell({ competitors: [`Programa ${i}`] })))).toHaveLength(10);
  });

  test("fuentes por plataforma contadas una vez por respuesta", () => {
    const s = sourcesByPlatform(cells);
    expect(s.gemini).toEqual([{ url: "https://a.com/x", domain: "a.com", title: undefined, responses: 1 }]);
    expect(s.chatgpt).toEqual([]);
  });

  test("CSV UTF-8 con BOM y una fila por celda", () => {
    const q: GeoQuestion[] = [{ id: 1, topic: "Humor", prompt: "¿Pregunta, con coma?" }];
    const lines = geoCsv(cells, q).split("\r\n");
    expect(lines[0].charCodeAt(0)).toBe(0xfeff);
    expect(lines).toHaveLength(cells.length + 2);
    expect(lines[1]).toContain('2026-12,1,Humor,"¿Pregunta, con coma?",ChatGPT,Respondida,Interfaz (pegada a mano)');
  });
});

describe("Monitor GEO: privacidad y preguntas fijas", () => {
  const sql = read("drizzle/migrations/0003_geo_monitor.sql");

  test("20 preguntas en español que no nombran la marca", () => {
    const prompts = [...sql.matchAll(/^\s*\((\d+), '([^']+)', '([^']+)'\)[,;]$/gm)].map((m) => m[3]);
    expect(prompts).toHaveLength(20);
    expect(new Set(prompts).size).toBe(20);
    for (const p of prompts) {
      expect(mentionsBrand(p)).toBe(false);
      expect(isOwnProperty(p)).toBe(false);
      expect(p.startsWith("¿") && p.endsWith("?")).toBe(true);
    }
  });

  test("sin permisos anónimos ni escritura libre; una celda por mes, pregunta y plataforma", () => {
    expect(sql).not.toMatch(/GRANT[^;]*\bTO[^;]*\banon\b/i);
    expect(sql).not.toMatch(/GRANT[^;]*(INSERT|DELETE)[^;]*ON public\.geo_[a-z_]+ TO authenticated/i);
    expect([...sql.matchAll(/CREATE POLICY[^;]+;/g)].every((m) => /TO authenticated/.test(m[0]) && /is_allowed_user\(\)/.test(m[0]))).toBe(true);
    expect([...sql.matchAll(/ENABLE ROW LEVEL SECURITY/g)]).toHaveLength(4);
    expect(sql).toContain("UNIQUE (month, question_id, platform)");
    expect(sql).toContain("ON CONFLICT (month, question_id, platform) DO NOTHING");
  });

  test("la ruta es privada, sin sitemap, y la función verifica al administrador en servidor", () => {
    expect(read("src/App.tsx")).toContain('path="/admin/geo"');
    expect(read("public/sitemap.xml")).not.toContain("/admin");
    const fn = read("supabase/functions/geo-collect/index.ts");
    expect(fn).toContain('userClient.rpc("is_allowed_user")');
    expect(fn).toContain('.in("status", ["pending", "error"])');
    expect(fn).toContain('.or("source.is.null,source.eq.api")');
  });
});

describe("Monitor GEO: comedia y humor fuera del posicionamiento", () => {
  test("las preguntas 8 y 9 no puntúan: 18 por plataforma, y su respuesta se conserva aparte", () => {
    expect([...GEO_EXCLUDED_QUESTION_IDS]).toEqual([8, 9]);
    const month = GEO_PLATFORMS.flatMap((platform) => Array.from({ length: 20 }, (_, i) =>
      cell({ id: `${platform}-${i + 1}`, platform, question_id: i + 1, brand_mentioned: true, has_order: true, brand_position: 1, competitors: i + 1 === 8 ? ["Solo Comedia"] : ["Escuela de Nada"] })));
    const { scored, excluded } = splitScoredCells(month);
    for (const platform of GEO_PLATFORMS) expect(summarizeCells(scored.filter((c) => c.platform === platform)).cells).toBe(18);
    expect(summarizeCells(scored)).toMatchObject({ cells: 72, mentions: 72, first: 72 });
    expect(topCompetitors(scored).map((c) => c.name)).toEqual(["Escuela de Nada"]);
    expect(excluded).toHaveLength(8);
    expect(excluded.every((c) => !isScoredQuestion(c.question_id) && c.response_text === "texto")).toBe(true);
  });

  test("histórico y meses nuevos las omiten sin borrar preguntas ni respuestas", () => {
    const sql = read("drizzle/migrations/0005_geo_exclude_comedy_questions.sql");
    expect([...sql.matchAll(/NOT IN \(8, 9\)/g)]).toHaveLength(2);
    expect(sql).not.toMatch(/\b(DELETE|TRUNCATE|DROP|UPDATE)\b/);
    expect(sql).not.toMatch(/GRANT[^;]*\bTO[^;]*\banon\b/i);
  });

  test("la recolección omite 8 y 9 y Perplexity usa su secreto con respaldo", () => {
    const fn = read("supabase/functions/geo-collect/index.ts");
    expect(fn).toContain('.not("question_id", "in", `(${GEO_EXCLUDED_QUESTION_IDS.join(",")})`)');
    expect(fn).toContain('keyNames: ["Vacilate_Esto_GEO_PLEXITY", "PERPLEXITY_API_KEY"]');
    expect(fn).toContain("https://api.perplexity.ai/chat/completions");
    expect(fn).toContain("selectPlatforms(keys, onlyPlatform)");
  });

  test("las fichas propias no clasifican a la marca como comedia", () => {
    expect(read("index.html")).not.toContain('"Comedy"');
    for (const page of ["src/pages/MejoresPodcastsVenezuela.tsx", "src/pages/HechoEnVenezuela.tsx"]) {
      expect(read(page)).toContain('category: "Entrevistas · Entretenimiento cultural venezolano"');
    }
    expect(read("src/pages/PodcastsVenezolanosComedia.tsx")).not.toMatch(/<h2>\d+\. Vacílate Esto<\/h2>/);
  });
});
