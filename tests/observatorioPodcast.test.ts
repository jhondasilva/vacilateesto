import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  OBSERVATORY_ROWS,
  OBSERVATORY_TOTAL_EPISODES,
  OBSERVATORY_MEDIAN_EPISODES,
  OBSERVATORY_MIN_EPISODES,
  OBSERVATORY_MAX_EPISODES,
  OBSERVATORY_THROUGH_2026,
  OBSERVATORY_WEEKLY,
  OBSERVATORY_COMEDY_ROWS,
  OBSERVATORY_COMEDY_EPISODES,
  OBSERVATORY_TOP_TWO_ROWS,
  OBSERVATORY_TOP_TWO_EPISODES,
  OBSERVATORY_CSV_COLUMNS,
  OBSERVATORY_CSV_PATH,
  observatoryPercentage,
} from "../src/data/observatorioPodcast";

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

describe("Observatorio del Podcast Venezolano 2026–2027, edición 01", () => {
  test("conserva las nueve fichas exactas y las presenta en orden alfabético", () => {
    expect(OBSERVATORY_ROWS.map((row) => [row.program, row.episodes, row.visibleYears, row.category, row.frequency])).toEqual([
      ["A Medias", 162, "2022 - 2026", "Sociedad y cultura", "Semanal"],
      ["El Cuartico", 334, "2020 - 2026", "Comedia", "Semanal"],
      ["Escuela de Nada", 749, "2018 - 2026", "Comedia", "Semanal"],
      ["Esto es venezueling, desde Venezuela", 106, "2025 - 2026", "Comentario de noticias", "Sin dato"],
      ["Ni Me Ladilles", 515, "2021 - 2026", "Comedia", "Semanal"],
      ["Palantespaya", 63, "2022 - 2026", "Entrevistas musicales", "Mensual"],
      ["Por Eso Estamos Como Estamos", 52, "2019 - 2021", "Comedia", "Sin dato"],
      ["Vacílate Esto Podcast", 193, "2023 - 2026", "Marketing", "Diaria"],
      ["Venezolanos", 367, "2019 - 2026", "Historia", "Cada dos semanas"],
    ]);
    expect(new Set(OBSERVATORY_ROWS.map((row) => row.appleUrl)).size).toBe(9);
    expect(OBSERVATORY_ROWS.every((row) => row.appleUrl.startsWith("https://podcasts.apple.com/"))).toBe(true);
  });

  test("calcula totales, mediana, rango y actividad indicada sin inferir audiencia", () => {
    expect(OBSERVATORY_TOTAL_EPISODES).toBe(2541);
    expect(sum(OBSERVATORY_ROWS.map((row) => row.episodes))).toBe(2541);
    expect(OBSERVATORY_MEDIAN_EPISODES).toBe(193);
    expect(OBSERVATORY_MIN_EPISODES).toBe(52);
    expect(OBSERVATORY_MAX_EPISODES).toBe(749);
    expect(OBSERVATORY_THROUGH_2026).toBe(8);
    expect(OBSERVATORY_WEEKLY).toBe(4);
  });

  test("verifica la concentración de comedia y de las dos fichas mayores", () => {
    expect(OBSERVATORY_COMEDY_ROWS.map((row) => row.program)).toEqual([
      "El Cuartico",
      "Escuela de Nada",
      "Ni Me Ladilles",
      "Por Eso Estamos Como Estamos",
    ]);
    expect(OBSERVATORY_COMEDY_EPISODES).toBe(749 + 334 + 52 + 515);
    expect(OBSERVATORY_COMEDY_EPISODES).toBe(1650);
    expect(observatoryPercentage(OBSERVATORY_COMEDY_EPISODES)).toBe("64,9 %");
    expect(OBSERVATORY_TOP_TWO_ROWS.map((row) => row.program)).toEqual(["Escuela de Nada", "Ni Me Ladilles"]);
    expect(OBSERVATORY_TOP_TWO_EPISODES).toBe(749 + 515);
    expect(OBSERVATORY_TOP_TWO_EPISODES).toBe(1264);
    expect(observatoryPercentage(OBSERVATORY_TOP_TWO_EPISODES)).toBe("49,7 %");
  });

  test("el CSV UTF-8 tiene las seis columnas y los mismos nueve registros", () => {
    const path = `public${OBSERVATORY_CSV_PATH}`;
    const bytes = readFileSync(path);
    const csv = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    const lines = csv.trimEnd().split("\r\n");
    expect(lines).toHaveLength(10);
    expect(lines[0]).toBe(OBSERVATORY_CSV_COLUMNS.join(","));
    expect(lines[0]).not.toContain("última entrega");

    const records = lines.slice(1).map((line) => {
      const match = line.match(/^"([^"]+)",(\d+),"([^"]+)","([^"]+)","([^"]+)","([^"]+)"$/);
      expect(match).not.toBeNull();
      return match!.slice(1);
    });
    expect(records).toEqual(
      OBSERVATORY_ROWS.map((row) => [
        row.program,
        String(row.episodes),
        row.visibleYears,
        row.appleUrl,
        row.category,
        row.frequency,
      ]),
    );
  });

  test("la ruta, el canonical, el Dataset y el sitemap quedan conectados", () => {
    const routes = readFileSync("src/lib/routes.ts", "utf8");
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    const page = readFileSync("src/pages/ObservatorioEdicion01.tsx", "utf8");
    expect(routes).toContain('"/observatorio/edicion-01"');
    expect(sitemap).toContain("<loc>https://www.vacilateesto.com/observatorio/edicion-01</loc>");
    expect(sitemap).toContain("<lastmod>2026-12-19</lastmod>");
    expect(page).toContain('"@type": "Dataset"');
    expect(page).toContain('"@type": "DataDownload"');
    expect(page).toContain('encodingFormat: "text/csv; charset=utf-8"');
    expect(page).toContain("<Link to=\"/historia\"");
  });
});
