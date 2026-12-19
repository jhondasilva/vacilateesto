import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { PRESS_LINKS, PRESS_DOMAIN_COUNT, PRESS_TOPICS, PRESS_KINDS, matchesPressFilter } from "../src/data/pressCoverage";

const count = <K extends string>(key: (l: (typeof PRESS_LINKS)[number]) => K) =>
  PRESS_LINKS.reduce<Record<string, number>>((acc, l) => ((acc[key(l)] = (acc[key(l)] ?? 0) + 1), acc), {});

describe("Archivo de prensa", () => {
  test("exactamente 43 enlaces únicos en 29 dominios, con URL completa", () => {
    expect(PRESS_LINKS.length).toBe(43);
    expect(new Set(PRESS_LINKS.map((l) => l.url)).size).toBe(43);
    expect(PRESS_DOMAIN_COUNT).toBe(29);
    for (const l of PRESS_LINKS) {
      expect(l.url.startsWith("https://")).toBe(true);
      expect(l.title.length).toBeGreaterThan(0);
      expect(new URL(l.url).hostname.replace(/^www\./, "")).toBe(l.outlet);
    }
  });

  test("conteos por tema y por tipo; las republicaciones no se cuentan como cobertura", () => {
    expect(count((l) => l.topic)).toEqual({
      "podcast-eterno": 7, "podcast-en-la-cumbre": 10, "radio-ia": 8, television: 1, "pelotica-festivales": 17,
    });
    expect(count((l) => l.kind)).toEqual({
      cobertura: 30, entrevista: 1, republicacion: 9, "version-idioma": 1, emisora: 1, "ficha-festival": 1,
    });
    expect(PRESS_TOPICS.length).toBe(5);
    expect(PRESS_KINDS.length).toBe(6);
  });

  test("sin fuentes pendientes de verificación", () => {
    const all = PRESS_LINKS.map((l) => l.url).join(" ").toLowerCase();
    expect(all.includes("digital58")).toBe(false);
    expect(all.includes("arumbear")).toBe(false);
  });

  test("The Clios figura solo como ficha del festival", () => {
    const clios = PRESS_LINKS.filter((l) => l.outlet === "clios.com");
    expect(clios.map((l) => [l.kind, l.url])).toEqual([["ficha-festival", "https://clios.com/winners-gallery/details/198505"]]);
  });

  test("buscador y filtros", () => {
    const n = (f: Parameters<typeof matchesPressFilter>[1]) => PRESS_LINKS.filter((l) => matchesPressFilter(l, f)).length;
    expect(n({})).toBe(43);
    expect(n({ topic: "radio-ia" })).toBe(8);
    expect(n({ kind: "republicacion" })).toBe(9);
    expect(n({ topic: "podcast-en-la-cumbre", kind: "republicacion" })).toBe(4);
    expect(n({ q: "produ.com" })).toBe(4);
    expect(n({ q: "leon" })).toBe(n({ q: "león" }));
    expect(n({ q: "zzzz" })).toBe(0);
  });

  test("rutas nuevas en registro y sitemap", () => {
    const xml = readFileSync("public/sitemap.xml", "utf8");
    const routes = readFileSync("src/lib/routes.ts", "utf8");
    for (const p of ["/prensa", "/historia", "/premios"]) {
      expect(xml.includes(`<loc>https://www.vacilateesto.com${p}</loc>`)).toBe(true);
      expect(routes.includes(`"${p}"`)).toBe(true);
    }
  });
});
