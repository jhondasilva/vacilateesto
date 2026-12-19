import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { PRESS_LINKS, PRESS_DOMAIN_COUNT, PRESS_TOPICS, PRESS_KINDS, PRESS_CIRCUITS, matchesPressFilter } from "../src/data/pressCoverage";

const count = <K extends string>(key: (l: (typeof PRESS_LINKS)[number]) => K) =>
  PRESS_LINKS.reduce<Record<string, number>>((acc, l) => ((acc[key(l)] = (acc[key(l)] ?? 0) + 1), acc), {});

describe("Archivo de prensa", () => {
  test("exactamente 75 enlaces únicos en 44 dominios sin www, con URL completa", () => {
    expect(PRESS_LINKS.length).toBe(75);
    expect(new Set(PRESS_LINKS.map((l) => l.url)).size).toBe(75);
    expect(PRESS_DOMAIN_COUNT).toBe(44);
    for (const l of PRESS_LINKS) {
      expect(l.url.startsWith("https://")).toBe(true);
      expect(l.title.length).toBeGreaterThan(0);
      expect(new URL(l.url).hostname.replace(/^www\./, "")).toBe(l.outlet);
    }
  });

  test("conteos por tema y por tipo; emisiones, entrevistas y notas no se mezclan", () => {
    expect(count((l) => l.topic)).toEqual({
      "podcast-eterno": 22, "podcast-en-la-cumbre": 10, "radio-ia": 8, television: 1, "pelotica-festivales": 17, "radio-television": 17,
    });
    expect(count((l) => l.kind)).toEqual({
      cobertura: 52, entrevista: 3, republicacion: 13, "version-idioma": 1, emisora: 1, programacion: 1, emision: 3, "ficha-festival": 1,
    });
    expect(PRESS_TOPICS.length).toBe(6);
    expect(PRESS_KINDS.length).toBe(8);
  });

  test("las 22 referencias de El Podcast Eterno distinguen fases y republicaciones EFE", () => {
    const eterno = PRESS_LINKS.filter((l) => l.topic === "podcast-eterno");
    expect(eterno).toHaveLength(22);
    expect(eterno.every((l) => Boolean(l.stage))).toBe(true);
    expect(count((l) => l.stage ?? "sin-fase")).toMatchObject({ anuncio: 6, resultado: 15, retrospectiva: 1 });
    expect(PRESS_LINKS.filter((l) => l.syndication === "EFE").map((l) => [l.outlet, l.kind, l.stage])).toEqual([
      ["elcomercio.com", "republicacion", "resultado"],
      ["lajornadamaya.mx", "republicacion", "anuncio"],
      ["el-carabobeno.com", "republicacion", "anuncio"],
      ["primerahora.com", "republicacion", "resultado"],
    ]);
  });

  test("radio y televisión agrupa 17 fuentes nuevas y dos antecedentes por circuito", () => {
    expect(PRESS_LINKS.filter((l) => l.topic === "radio-television")).toHaveLength(17);
    expect(PRESS_CIRCUITS.map((c) => [c.id, PRESS_LINKS.filter((l) => l.circuit === c.id).length])).toEqual([
      ["union-radio", 6], ["venevision", 2], ["televen", 4], ["fm-center-ivc", 7],
    ]);
    const emissions = PRESS_LINKS.filter((l) => l.kind === "emision");
    expect(emissions).toHaveLength(3);
    expect(emissions.every((l) => l.outlet === "youtube.com" && l.channel === "Televen Tv")).toBe(true);
    expect(PRESS_LINKS.filter((l) => l.circuit === "fm-center-ivc").every((l) => l.outlet === "eldiario.com" && l.broadcasters?.join(",") === "FM Center,IVC")).toBe(true);
    expect(PRESS_LINKS.filter((l) => l.context?.startsWith("Partidazos") || l.context?.startsWith("Onda")).map((l) => l.kind)).toEqual(["entrevista", "entrevista"]);
  });

  test("Digital58 está verificado y Arumbear sigue fuera del recuento", () => {
    const all = PRESS_LINKS.map((l) => l.url).join(" ").toLowerCase();
    expect(all.includes("digital58")).toBe(true);
    expect(all.includes("arumbear")).toBe(false);
  });

  test("The Clios figura solo como ficha del festival", () => {
    const clios = PRESS_LINKS.filter((l) => l.outlet === "clios.com");
    expect(clios.map((l) => [l.kind, l.url])).toEqual([["ficha-festival", "https://clios.com/winners-gallery/details/198505"]]);
  });

  test("buscador y filtros", () => {
    const n = (f: Parameters<typeof matchesPressFilter>[1]) => PRESS_LINKS.filter((l) => matchesPressFilter(l, f)).length;
    expect(n({})).toBe(75);
    expect(n({ topic: "podcast-eterno" })).toBe(22);
    expect(n({ topic: "radio-ia" })).toBe(8);
    expect(n({ topic: "radio-television" })).toBe(17);
    expect(n({ kind: "republicacion" })).toBe(13);
    expect(n({ kind: "emision" })).toBe(3);
    expect(n({ q: "FM Center" })).toBe(7);
    expect(n({ q: "Televen Tv" })).toBe(3);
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
