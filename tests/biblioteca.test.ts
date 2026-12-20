import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { BIBLIOTECA_PATH, bibliotecaPath, filterFragments, fragmentUrl, LIBRARY_THEMES, type ThemeFile } from "../src/data/biblioteca";
import { BRAND_LONG, BRAND_SHORT, BRAND_TITLE } from "../src/data/brand";
import { isPublicRoute } from "../src/lib/routes";
import { buildStaticPages } from "../scripts/seo/staticPagesPlugin";
// @ts-expect-error módulos .mjs sin tipos
import { buildBiblioteca, renderBiblioteca } from "../scripts/seo/build-biblioteca.mjs";
// @ts-expect-error módulos .mjs sin tipos
import { loadInputs } from "../scripts/seo/build-archive.mjs";

const read = (f: string) => readFileSync(f, "utf8");
const SLUGS = ["historia-de-venezuela", "identidad-y-cultura", "personajes", "gastronomia", "leyendas-y-mitos", "nostalgia-y-cultura-popular", "mundo", "ciencia-y-tecnologia", "publicidad-y-marcas"];
const norm = (s: string) => s.normalize("NFC").replace(/\s+/g, " ");
const files = new Map(SLUGS.map((s) => [s, JSON.parse(read(`public/biblioteca/${s}.json`)) as ThemeFile]));
const transcripts = new Map<string, Array<[number, string]>>();
const segments = (id: string) => {
  if (!transcripts.has(id)) transcripts.set(id, JSON.parse(read(`public/transcripciones/${id}.json`)).segments);
  return transcripts.get(id)!;
};
const shorts = new Map((JSON.parse(read("scripts/seo/data/shortsIndex.json")) as Array<{ id: string; lead: [number, string] | null; m: Array<[string, number, number, string]> }>).map((s) => [s.id, s]));

describe("Biblioteca digital de la venezolanidad", () => {
  it("publica los nueve temas pedidos, cada uno con introducción, artículos y fragmentos", () => {
    expect(LIBRARY_THEMES.map((t) => t.slug)).toEqual(SLUGS);
    for (const t of LIBRARY_THEMES) {
      expect(t.intro.length).toBeGreaterThanOrEqual(2);
      expect(t.articles.length).toBeGreaterThanOrEqual(2);
      expect(t.total).toBeGreaterThanOrEqual(10);
      expect(t.preview.length).toBeGreaterThan(0);
      expect(files.get(t.slug)!.fragments.length).toBe(t.total);
    }
  });

  it("conserva los 623 fragmentos comprobados", () => {
    expect(LIBRARY_THEMES.reduce((n, t) => n + t.total, 0)).toBe(623);
  });

  it("cada fragmento es literal: aparece en la transcripción pública, en ese tramo", () => {
    for (const file of files.values()) {
      for (const f of file.fragments) {
        const text = norm(f.x.replace(/^… /, "").replace(/ …$/, ""));
        if (f.kind === "episodio") {
          const seg = segments(f.id).find(([t]) => Math.floor(t) === f.t);
          expect(seg, `${f.id}@${f.t}`).toBeTruthy();
          expect(norm(seg![1]), `${f.id}@${f.t}`).toContain(text);
        } else {
          const sh = shorts.get(f.id);
          expect(sh, f.id).toBeTruthy();
          const sources = [sh!.lead?.[1] ?? "", ...sh!.m.map((m) => m[3])].map(norm);
          expect(sources, f.id).toContain(norm(f.x));
        }
        expect(fragmentUrl(f)).toBe(`https://www.youtube.com/watch?v=${f.id}&t=${f.t}s`);
        expect(f.title.length).toBeGreaterThan(0);
      }
    }
  });

  it("los archivos generados están al día con el generador", () => {
    const rendered = renderBiblioteca(buildBiblioteca(loadInputs())) as Map<string, string>;
    for (const [file, content] of rendered) expect(read(file), file).toBe(content);
  });

  it("no expone datos técnicos: solo tipo, id, título, fecha, segundo y texto", () => {
    for (const file of files.values()) for (const f of file.fragments) expect(Object.keys(f).sort()).toEqual(["date", "id", "kind", "t", "title", "x"]);
  });

  it("filtra por palabra sin tildes y por tipo", () => {
    const all = files.get("historia-de-venezuela")!.fragments;
    const found = filterFragments(all, "bolivar", "todos");
    expect(found.length).toBeGreaterThan(0);
    expect(found.length).toBeLessThan(all.length);
    expect(filterFragments(all, "", "short").every((f) => f.kind === "short")).toBe(true);
    expect(filterFragments(all, "zzzqqq", "todos")).toEqual([]);
  });

  it("rutas públicas, sitemap, llms.txt y enlaces internos existentes", () => {
    const sitemap = read("public/sitemap.xml");
    const llms = read("public/llms.txt");
    for (const path of [BIBLIOTECA_PATH, ...SLUGS.map(bibliotecaPath)]) {
      expect(isPublicRoute(path), path).toBe(true);
      expect(sitemap.split(`<loc>https://www.vacilateesto.com${path}</loc>`).length - 1, path).toBe(1);
    }
    expect(isPublicRoute("/biblioteca/No_Valido")).toBe(false);
    expect(llms).toContain("(/biblioteca)");
    const app = read("src/App.tsx");
    for (const t of LIBRARY_THEMES) {
      for (const l of [...t.articles, ...t.related]) {
        const path = l.href.split(/[?#]/)[0];
        if (path.startsWith("/blog/")) expect(app.includes(`"${path}"`) || read("src/data/venezolanidad.ts").includes(path.slice(6)), l.href).toBe(true);
        else if (path.startsWith("/temas/")) expect(existsSync(`public/archivo/temas/${path.slice(7)}.json`), l.href).toBe(true);
        else expect(path === "/" || isPublicRoute(path), l.href).toBe(true);
      }
    }
  });

  it("el HTML inicial de la portada y de cada tema lleva su texto y fragmentos reales", () => {
    const pages = new Map(buildStaticPages(process.cwd()).map((p) => [p.path, p]));
    const home = pages.get(BIBLIOTECA_PATH)!;
    expect(home.bodyHtml).toContain("Biblioteca digital de la venezolanidad");
    expect(home.bodyHtml).toContain("<h1>Biblioteca de Vacílate Esto</h1>");
    for (const t of LIBRARY_THEMES) {
      expect(home.bodyHtml).toContain(`href="${bibliotecaPath(t.slug)}"`);
      const page = pages.get(bibliotecaPath(t.slug))!;
      expect(page.canonical).toBe(`https://www.vacilateesto.com${bibliotecaPath(t.slug)}`);
      expect(page.bodyHtml).toContain(`<h1>${t.name}</h1>`);
      expect(page.bodyHtml).toContain(`watch?v=${t.preview[0].id}&amp;t=${t.preview[0].t}s`);
      expect(page.bodyHtml.match(/<blockquote>/g)!.length).toBe(t.preview.length);
      expect(JSON.stringify(page.jsonLd)).toContain('"Clip"');
    }
    expect(new Set([...pages.values()].map((p) => p.description)).size).toBe(pages.size);
  });
});

describe("posicionamiento público", () => {
  const PUBLIC = ["index.html", "public/llms.txt", "vite.config.ts", "src/pages/Index.tsx", "src/lib/seo.ts", "src/components/HeroSection.tsx", "src/components/Footer.tsx", "src/pages/MediaKit.tsx", "src/pages/Hosts.tsx", "src/components/VacilateElMundialSection.tsx"];
  it("usa el título y la descripción nuevos", () => {
    expect(BRAND_TITLE).toBe("Vacílate Esto | Entretenimiento y cultura desde Venezuela");
    expect(read("index.html")).toContain(`<title>${BRAND_TITLE}</title>`);
    expect(read("src/lib/seo.ts")).toContain(BRAND_TITLE);
    expect(read("index.html")).toContain(BRAND_SHORT);
    expect(BRAND_LONG).toMatch(/marca de entretenimiento y cultura hecha en Venezuela.*2020/);
    expect(BRAND_LONG).toMatch(/El podcast es uno de sus formatos/);
  });
  it("retira Fun Educaitment, el encuadre anterior, cifras sin fuente y voseo", () => {
    for (const f of PUBLIC) {
      const text = read(f);
      expect(text, f).not.toMatch(/educaitment|sistema de contenidos/i);
      expect(text, f).not.toMatch(/2M\+|2,000,000|Más de 2 millones|label: "Engagement"|On Air|4\.9 rating|>4\.9</);
      expect(text, f).not.toMatch(/\b(querés|podés|tenés|suscribite|seguinos|mirá)\b/i);
    }
  });
  it("la portada sigue el orden pedido y ya no muestra negocio, métricas ni agenda", () => {
    const index = read("src/pages/Index.tsx");
    const order = ["<HeroSection />", "<HomeSearchSection />", "<BibliotecaHomeSection />", "<EpisodesSection />", "<ShortsSection />", "<CumbreHomeSection />", "<BlogSection />", "<HostsSection />", "<ProjectsIntroSection />", "<FaliHomeSection />", "<VacilateElMundialSection />", "<NewsletterSection />", "<BrandsContactSection />"];
    const at = order.map((tag) => index.indexOf(tag));
    expect(at.every((i) => i > 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(index).not.toMatch(/ImpactSection|MediaHoldingSection|AgendaSection|PlatformsSection|EcosystemSection/);
    expect(read("src/pages/MediaKit.tsx")).toContain("<MediaHoldingSection />");
    expect(read("src/components/HeroSection.tsx")).toContain("/episodios/${latest.video_id}");
  });
  it("Vacílate Esto no figura en el ranking de comedia y la URL se conserva", () => {
    const page = read("src/pages/PodcastsVenezolanosComedia.tsx");
    expect(page).toContain("no forma parte de ella");
    expect(page).not.toMatch(/name:\s*"Vacílate Esto"|<h[23][^>]*>[^<]*Vacílate Esto/);
    expect(isPublicRoute("/podcasts-venezolanos-comedia")).toBe(true);
    expect(read("public/llms.txt")).toContain("no forma parte de ese ranking");
    expect(read("src/components/Header.tsx")).toContain('{ label: "Biblioteca", href: "/biblioteca" }');
  });
});
