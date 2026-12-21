import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  CUMBRE_ALLIES, CUMBRE_CLOSING, CUMBRE_EPISODES, CUMBRE_FINAL, CUMBRE_FINAL_CHAPTERS, CUMBRE_FINAL_CTA, CUMBRE_FINAL_START, CUMBRE_INSTITUTION, CUMBRE_THANKS,
  cumbreJsonLd, cumbreVideoObjects,
} from "../src/data/cumbre";
import { buildStaticPages } from "../scripts/seo/staticPagesPlugin";

const page = readFileSync("src/pages/PodcastEnLaCumbre.tsx", "utf8");
const closing = readFileSync("src/components/cumbre/CumbreClosing.tsx", "utf8");
const home = readFileSync("src/components/CumbreHomeSection.tsx", "utf8");

describe("Podcast en la Cumbre: trilogía concluida", () => {
  test("el llamado al episodio final es el enlace exacto", () => {
    expect(CUMBRE_FINAL_CTA).toBe("https://www.youtube.com/watch?v=tQYFVCCwl0w&t=200s");
    expect(CUMBRE_FINAL_START).toBe(200);
    expect(CUMBRE_FINAL.title).toBe("La hazaña imposible de subir a Bolívar al Pico Bolívar");
    expect(home).toContain("CUMBRE_FINAL_CTA");
    expect(closing).toContain("CUMBRE_FINAL_CTA");
  });

  test("son tres episodios en orden y el relato cierra con «Lo logramos»", () => {
    expect(CUMBRE_EPISODES.map((e) => e.videoId)).toEqual(["NdrcKpsD0UU", "NZWSKJvOdXg", "tQYFVCCwl0w"]);
    expect(CUMBRE_EPISODES.map((e) => e.mountain)).toEqual(["Pico Naiguatá", "Monte Roraima", "Pico Bolívar"]);
    expect(CUMBRE_CLOSING.title).toBe("Lo logramos");
    const text = CUMBRE_CLOSING.paragraphs.join(" ");
    expect(text).toContain("21 de noviembre de 2026");
    expect(text).toContain("Campamento Albornoz");
  });

  test("los capítulos empiezan en cero, van en orden y caben en el episodio", () => {
    expect(CUMBRE_FINAL_CHAPTERS.length).toBe(11);
    expect(CUMBRE_FINAL_CHAPTERS[0].start).toBe(0);
    CUMBRE_FINAL_CHAPTERS.forEach((c, i) => {
      if (i) expect(c.start).toBeGreaterThan(CUMBRE_FINAL_CHAPTERS[i - 1].start);
      expect(c.start).toBeLessThan(CUMBRE_FINAL.durationSeconds);
    });
  });

  test("el agradecimiento nombra a los catorce aliados y a Inparques aparte", () => {
    expect(CUMBRE_ALLIES.map((a) => a.name)).toEqual([
      "Ford", "Banco de Venezuela", "Harina P.A.N.", "Ronco", "Club Social", "Plan B", "Planeta Sport", "Planeta Respiratorio", "Quimicolor",
      "Speed Stick", "Diablitos Underwood", "Empire Keeway", "Plumrose", "Protex",
    ]);
    expect(CUMBRE_ALLIES.some((a) => /inparques/i.test(a.name))).toBe(false);
    expect(CUMBRE_INSTITUTION.name).toBe("Inparques");
    for (const a of CUMBRE_ALLIES) if (a.url) expect(a.url).toMatch(/^https:\/\//);
    // Sin sitio oficial comprobado: se nombran sin enlace.
    expect(CUMBRE_ALLIES.filter((a) => !a.url).map((a) => a.name)).toEqual(["Ronco", "Plan B", "Planeta Respiratorio"]);
  });

  test("el especial no vende ni proclama récords", () => {
    const all = [page, closing, home, JSON.stringify(CUMBRE_CLOSING), JSON.stringify(CUMBRE_THANKS)].join("\n");
    expect(all).not.toMatch(/mailto:/);
    expect(all).not.toMatch(/para marcas|propuesta|paquete|patrocin|MediaKit-2026|Quiero sumarme/i);
    expect([closing, home, JSON.stringify(CUMBRE_CLOSING), JSON.stringify(CUMBRE_THANKS)].join("\n")).not.toMatch(/r[eé]cord/i);
  });

  test("el schema lleva los tres videos y los capítulos del final", () => {
    const videos = cumbreVideoObjects();
    expect(videos.map((v) => v.embedUrl)).toEqual(CUMBRE_EPISODES.map((e) => `https://www.youtube.com/embed/${e.videoId}`));
    expect(videos.map((v) => v.duration)).toEqual(["PT1H9M10S", "PT1H1M29S", "PT58M19S"]);
    const clips = (videos[2] as { hasPart: { startOffset: number; endOffset: number }[] }).hasPart;
    expect(clips.length).toBe(11);
    expect(clips[10].endOffset).toBe(3499);
    expect(JSON.stringify(cumbreJsonLd())).toContain('"numberOfEpisodes":3');
  });

  test("el HTML inicial trae el cierre, el enlace exacto y el agradecimiento", () => {
    const html = buildStaticPages(process.cwd()).find((p) => p.path === "/podcast-en-la-cumbre")!.bodyHtml;
    expect(html).toContain("lo logramos");
    expect(html).toContain("https://www.youtube.com/watch?v=tQYFVCCwl0w&amp;t=200s");
    expect(html).toContain("Inparques");
    expect(html).not.toContain("mailto:");
  });
});
