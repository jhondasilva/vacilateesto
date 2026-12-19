import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import {
  blockText, CUENTOS, cuentoPath, cuentoWordCount, EDITORIAL_SHORTCUTS, GUIDE, GUIDE_LINKS, guideJsonLd, HOME_INTRO, podcastSeriesSchema,
  POSITIONING, VENEZOLANIDAD_PATH, type Block, type Inline,
} from "../src/data/venezolanidad";
import { findSearchShortcuts } from "../src/lib/searchShortcuts";
import { isPublicRoute } from "../src/lib/routes";
import { buildStaticPages } from "../scripts/seo/staticPagesPlugin";

const read = (p: string) => readFileSync(p, "utf8");
const index = JSON.parse(read("src/data/episodeTranscripts.json")) as { id: string; duration: number }[];
const links = (blocks: Block[]) => blocks.flatMap((b) => ("p" in b ? b.p.filter((i): i is Extract<Inline, { href: string }> => typeof i !== "string" && "href" in i) : []));
const allBlocks = [...CUENTOS.flatMap((c) => c.blocks), ...GUIDE.cuento, ...GUIDE.valentina, ...GUIDE.method];
const allText = [...allBlocks.map(blockText), ...CUENTOS.map((c) => c.question), POSITIONING, GUIDE.audienceNote, HOME_INTRO.question, HOME_INTRO.body].join("\n");

describe("Venezolanidad: textos pedidos", () => {
  test("portada, H1 y posicionamiento van tal como se pidieron", () => {
    expect(HOME_INTRO.question).toBe("¿Tú sabes qué es lo que más nos gusta de un buen cuento? Que al día siguiente se lo estás echando a alguien más.");
    expect(HOME_INTRO.body).toBe("Somos Juan y Jhon. En Vacílate Esto conversamos sobre Venezuela y el mundo con la curiosidad de quien todavía pregunta ¿y eso por qué? Nos gustan la historia, las anécdotas y esas teorías que uno lleva a la mesa a ver si aguantan la discusión.");
    expect(GUIDE.h1).toBe("¿Qué tiene de venezolano echar un cuento?");
    expect(POSITIONING).toBe("Vacílate Esto es un podcast venezolano de entretenimiento para adultos de más de 25 años que disfrutan una conversación inteligente y divertida. Hablamos de lo que nos hace venezolanos y de lo que pasa en el mundo, desde una sobremesa en Caracas hasta una discusión sobre la familia de Bolívar.");
    const hero = read("src/components/HeroSection.tsx");
    expect(hero).toContain("{HOME_INTRO.question}");
    expect(hero).toContain("to={VENEZOLANIDAD_PATH}");
  });

  test("tres cuentos de 280 a 450 palabras, con su arranque y una pregunta al cierre", () => {
    expect(CUENTOS.map((c) => [c.h1, blockText(c.blocks[0])])).toEqual([
      ["¿Cómo se discutía la Independencia en la familia de Bolívar?", "Imagínate tener que explicarle a tu hermano Simón Bolívar que tú querías que siguiera mandando el rey."],
      ["¿Cuándo empieza la Navidad en tu casa?", "Hay gente que te da una fecha. Hay gente que te pone una gaita."],
      ["¿La pandemia nos volvió tiktokeros?", "Tengo una teoría. Con esas tres palabras se puede ir media sobremesa."],
    ]);
    for (const c of CUENTOS) {
      const words = cuentoWordCount(c);
      expect(words).toBeGreaterThanOrEqual(280);
      expect(words).toBeLessThanOrEqual(450);
      expect(c.question.trim().endsWith("?")).toBe(true);
      expect(c.description.length).toBeLessThanOrEqual(160);
    }
    expect(blockText(CUENTOS[0].blocks[1])).toContain("recurso nuestro");
  });

  test("cada cuento enlaza su episodio real y el minuto pedido de YouTube", () => {
    const expected: Record<string, [string, number][]> = {
      "independencia-familia-bolivar-maria-antonia": [["eXk_Cz_HGiE", 200]],
      "cuando-empieza-la-navidad-en-tu-casa": [["eM7ROD4m7QI", 300]],
      "la-pandemia-nos-volvio-tiktokeros": [["wG1J1lFmKw0", 450], ["wyvHQFLP8D4", 400]],
    };
    for (const c of CUENTOS) {
      expect(c.sources.map((s) => [s.videoId, s.start])).toEqual(expected[c.slug]);
      const hrefs = links(c.blocks).map((l) => l.href);
      for (const s of c.sources) {
        const episode = index.find((e) => e.id === s.videoId);
        expect(episode).toBeDefined();
        expect(s.end ?? s.start).toBeLessThan(episode!.duration);
        expect(existsSync(`public/transcripciones/${s.videoId}.json`)).toBe(true);
        expect(hrefs).toContain(`/episodios/${s.videoId}`);
        expect(hrefs).toContain(`https://www.youtube.com/watch?v=${s.videoId}&t=${s.start}s`);
      }
    }
    expect(CUENTOS[0].sources[0].end).toBe(400);
    const valentina = links(GUIDE.valentina).map((l) => l.href);
    expect(valentina).toContain("https://www.youtube.com/watch?v=HxelSRHUl6M&t=550s");
    expect(valentina).toContain("https://www.youtube.com/watch?v=HxelSRHUl6M&t=1000s");
  });

  test("sin citas textuales, sin comedia, sin emojis ni fórmulas de contraste", () => {
    expect(allText).not.toMatch(/["“”«»]/);
    expect(allText).not.toMatch(/comedia|humor|c[oó]mic/i);
    expect(allText).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(allText).not.toMatch(/\bno (es|son|somos|era|fue)\b[^.?!]*\b(sino|es|son|somos)\b/i);
    expect(allText).not.toMatch(/#1|número uno|el mejor podcast|más viral/i);
  });
});

describe("Venezolanidad: rutas, enlaces y metadatos", () => {
  const sitemap = read("public/sitemap.xml");
  const paths = [VENEZOLANIDAD_PATH, ...CUENTOS.map((c) => cuentoPath(c.slug))];

  test("rutas públicas, sitemap sin duplicados, llms.txt, índice del blog y pie", () => {
    const llms = read("public/llms.txt");
    for (const p of paths) {
      expect(isPublicRoute(p)).toBe(true);
      expect(sitemap.split(`<loc>https://www.vacilateesto.com${p}</loc>`)).toHaveLength(2);
      expect(llms).toContain(`(${p})`);
    }
    const app = read("src/App.tsx");
    expect(app).toContain('path="/venezolanidad"');
    expect(app.indexOf("CUENTOS.map")).toBeLessThan(app.indexOf('path="/blog/:slug"'));
    expect(read("src/pages/blog/BlogIndex.tsx")).toContain("...CUENTOS.map");
    expect(read("src/components/Footer.tsx")).toContain('href: "/venezolanidad"');
  });

  test("los enlaces internos apuntan a rutas reconocidas", () => {
    const internal = [...links(allBlocks).map((l) => l.href), ...GUIDE_LINKS.map((l) => l.href)].filter((h) => h.startsWith("/"));
    expect(internal.length).toBeGreaterThan(8);
    for (const href of internal) expect(isPublicRoute(href)).toBe(true);
    expect(existsSync("public/archivo/temas/cultura-e-identidad-venezolana.json")).toBe(true);
    expect(read("src/data/guests.ts")).toContain('slug: "valentina-quintero"');
  });

  test("HTML inicial de la guía y de cada cuento con su texto y sus enlaces", () => {
    const pages = buildStaticPages(process.cwd());
    for (const p of paths) expect(pages.filter((page) => page.path === p)).toHaveLength(1);
    const guide = pages.find((page) => page.path === VENEZOLANIDAD_PATH)!;
    expect(guide.bodyHtml).toContain(`<h1>${GUIDE.h1}</h1>`);
    expect(guide.bodyHtml).toContain(POSITIONING);
    for (const c of CUENTOS) {
      expect(guide.bodyHtml).toContain(`href="${cuentoPath(c.slug)}"`);
      const page = pages.find((x) => x.path === cuentoPath(c.slug))!;
      expect(page.bodyHtml).toContain(`<h1>${c.h1}</h1>`);
      expect(page.bodyHtml).toContain(blockText(c.blocks[0]));
      expect(page.bodyHtml).toContain(c.question);
      expect(page.bodyHtml).toContain(`href="${VENEZOLANIDAD_PATH}"`);
      expect(page.canonical).toBe(`https://www.vacilateesto.com${cuentoPath(c.slug)}`);
    }
  });

  test("PodcastSeries coherente: mismo @id, edad como público objetivo y sin género de comedia", () => {
    const series = podcastSeriesSchema();
    expect(series["@id"]).toBe("https://www.vacilateesto.com/#podcast");
    expect(series.description).toBe(POSITIONING);
    expect(series.audience).toEqual({ "@type": "PeopleAudience", suggestedMinAge: 25 });
    expect(JSON.stringify(guideJsonLd())).not.toMatch(/comedy|comedia/i);
    expect(read("src/pages/Index.tsx")).toContain('"@id": "https://www.vacilateesto.com/#podcast"');
    expect(read("src/pages/Index.tsx")).toContain('"suggestedMinAge": TARGET_MIN_AGE');
  });

  test("el buscador lleva a la guía y a los cuentos", () => {
    expect(EDITORIAL_SHORTCUTS).toHaveLength(4);
    expect(findSearchShortcuts("venezolanidad")).toContainEqual({ kind: "guía", label: GUIDE.h1, path: VENEZOLANIDAD_PATH });
    expect(findSearchShortcuts("Maria Antonia Bolivar").map((s) => s.path)).toContain(cuentoPath(CUENTOS[0].slug));
    expect(findSearchShortcuts("tiktok pandemia").map((s) => s.path)).toContain(cuentoPath(CUENTOS[2].slug));
  });
});
