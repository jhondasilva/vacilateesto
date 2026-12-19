import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  EDITION_02_ROWS, EDITION_02_METRICS, EDITION_02_COLUMNS, EDITION_02_CSV_PATH,
  edition02Csv, matchesEdition02,
} from "../src/data/observatorioEdicion02";
import { OBSERVATORY_ROWS } from "../src/data/observatorioPodcast";
import { isPublicRoute } from "../src/lib/routes";

describe("Observatorio, edición 02", () => {
  test("50 IDs Apple únicos, nombres alfabéticos y nueve fichas originales intactas", () => {
    expect(EDITION_02_ROWS).toHaveLength(50);
    expect(new Set(EDITION_02_ROWS.map((row) => row.id)).size).toBe(50);
    const names = EDITION_02_ROWS.map((row) => row.program);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "es")));
    for (const original of OBSERVATORY_ROWS) {
      const row = EDITION_02_ROWS.find((row) => row.appleUrl === original.appleUrl)!;
      expect([row.program, row.visibleYears, row.episodes]).toEqual([original.program, original.visibleYears, original.episodes]);
    }
    for (const row of EDITION_02_ROWS) {
      expect(Number.isInteger(row.episodes) && row.episodes > 0).toBe(true);
      expect(row.appleUrl).toMatch(/^https:\/\/podcasts\.apple\.com\/[a-z]{2}\/podcast\//);
      expect(row.appleUrl).toContain(`/id${row.id}`);
    }
    expect(EDITION_02_ROWS.find((r) => r.id === "1525022214")).toMatchObject({ program: "Venezuela Insider", episodes: 807, visibleYears: "2020 - 2026", appleUrl: "https://podcasts.apple.com/us/podcast/last-week-in-finance/id1525022214" });
    expect(EDITION_02_ROWS.find((r) => r.id === "1563442574")).toMatchObject({ program: "Rorshok Venezuela Update", episodes: 136 });
  });

  test("suma exactamente 6694 episodios", () => {
    expect(EDITION_02_METRICS.total).toBe(6694);
    expect(EDITION_02_ROWS.reduce((n, r) => n + r.episodes, 0)).toBe(6694);
  });
  test("mediana de 69 para muestra par, entre 63 y 75", () => {
    expect(EDITION_02_METRICS.median).toBe(69);
    const sorted = EDITION_02_ROWS.map((r) => r.episodes).sort((a, b) => a - b);
    expect(sorted.slice(24, 26)).toEqual([63, 75]);
  });
  test("20 catálogos menores de 50, excluyendo el límite", () => {
    expect(EDITION_02_METRICS.under50).toBe(20);
    expect(EDITION_02_ROWS.filter((r) => r.episodes < 50)).toHaveLength(20);
  });
  test("9 catálogos de 50 a 99, ambos límites incluidos", () => {
    expect(EDITION_02_METRICS.from50to99).toBe(9);
    expect(EDITION_02_ROWS.filter((r) => r.episodes >= 50 && r.episodes <= 99)).toHaveLength(9);
    expect(EDITION_02_ROWS.filter((r) => r.episodes >= 50 && r.episodes <= 99).map((r) => r.episodes)).toContain(50);
    expect(EDITION_02_ROWS.filter((r) => r.episodes >= 50 && r.episodes <= 99).map((r) => r.episodes)).toContain(99);
  });
  test("21 catálogos con 100 episodios o más; tramos suman 50", () => {
    expect(EDITION_02_METRICS.atLeast100).toBe(21);
    expect(EDITION_02_METRICS.under50 + EDITION_02_METRICS.from50to99 + EDITION_02_METRICS.atLeast100).toBe(50);
  });
  test("43 períodos incluyen 2026, sin convertir años en actividad actual", () => {
    expect(EDITION_02_METRICS.through2026).toBe(43);
    expect(EDITION_02_ROWS.filter((r) => /(?:^| - )2026$/.test(r.visibleYears))).toHaveLength(43);
  });
  test("filtro por nombre sin tildes ni diferencia de mayúsculas, sin alterar la muestra", () => {
    expect(EDITION_02_ROWS.filter((r) => matchesEdition02(r, "  apostol  ")).map((r) => r.program)).toEqual(["Apóstol Mario Luis Suárez"]);
    expect(EDITION_02_ROWS.filter((r) => matchesEdition02(r, "PAGINAS"))).toHaveLength(1);
    expect(EDITION_02_ROWS.filter((r) => matchesEdition02(r, "zzzinexistente"))).toHaveLength(0);
    expect(EDITION_02_ROWS.filter((r) => matchesEdition02(r, ""))).toHaveLength(50);
    expect(EDITION_02_METRICS.total).toBe(6694);
  });
  test("CSV UTF8 idéntico al dataset, 50 registros y cuatro campos comunes", () => {
    const raw = new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(`public${EDITION_02_CSV_PATH}`));
    expect(raw).toBe(edition02Csv());
    expect(raw.trimEnd().split("\r\n")).toHaveLength(51);
    expect(raw.split("\r\n")[0]).toBe(EDITION_02_COLUMNS.join(","));
    expect(EDITION_02_COLUMNS).toEqual(["programa", "años visibles", "episodios", "fuente Apple Podcasts"]);
  });
  test("CSV de edición 01 mantiene bytes originales", () => {
    const hash = createHash("sha256").update(readFileSync("public/downloads/observatorio-podcast-venezolano-2026-2027-edicion-01.csv")).digest("hex");
    expect(hash).toBe("1ddfba066818836351424e2ec087fe97111cd38976e2300dd98a035988389745");
  });
  test("ambas ediciones tienen rutas públicas y entradas únicas en sitemap", () => {
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    for (const route of ["/observatorio", "/observatorio/edicion-01"]) {
      expect(isPublicRoute(route)).toBe(true);
      expect(sitemap.split(`<loc>https://www.vacilateesto.com${route}</loc>`)).toHaveLength(2);
    }
    const archive = readFileSync("src/pages/ObservatorioEdicion01.tsx", "utf8");
    expect(archive).toContain("`${SITE}/observatorio/edicion-01`");
  });
});
