import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { FORMAT_PAGES, fichasByTheme, fichasFromFormat, formatJsonLd, formatTitle, videoHref } from "../src/data/formats";
import { HOST_PROFILES, hostJsonLd, hostPath, hostPress, hostTitle } from "../src/data/hosts";
import { FORMAT_SLUGS, HOST_SLUGS } from "../src/data/publicRoutes";
import { FICHAS } from "../src/data/fichas";
import { isPublicRoute } from "../src/lib/routes";
import { buildStaticPages } from "../scripts/seo/staticPagesPlugin";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const root = new URL("..", import.meta.url).pathname;
const membership = JSON.parse(read("scripts/seo/data/formatMembership.json")) as Record<string, string[]>;
const playlists = JSON.parse(read("src/data/channelPlaylists.json")) as { title: string; href: string }[];
const sitemap = read("public/sitemap.xml");
const llms = read("public/llms.txt");
const pages = buildStaticPages(root);
const BANNED = /fun educaitment|#1|n[uú]mero uno|el mejor podcast|m[aá]s viral|\bcomedia\b|\bhumor\b|\b(vos|ten[eé]s|mir[aá]|escuch[aá])\b|no es (un|una|solo) .{0,40}, es /i;

describe("páginas de formato", () => {
  test("las ocho rutas pedidas existen, son públicas y están en sitemap y llms", () => {
    expect(FORMAT_PAGES.map((f) => f.path)).toEqual(["/podcast", "/charlas", "/marketing-edition", "/cuentos", "/comiendo", "/metraje", "/deportes", "/investigaciones"]);
    expect(FORMAT_PAGES.map((f) => f.slug)).toEqual([...FORMAT_SLUGS]);
    for (const f of FORMAT_PAGES) {
      expect(isPublicRoute(f.path)).toBe(true);
      expect(sitemap).toContain(`<loc>https://www.vacilateesto.com${f.path}</loc>`);
      expect(llms).toContain(`https://www.vacilateesto.com${f.path})`);
      expect(formatTitle(f).length).toBeLessThanOrEqual(70);
      expect(f.description.length).toBeGreaterThanOrEqual(110);
      expect(f.description.length).toBeLessThanOrEqual(160);
    }
  });
  test("los videos de cada formato pertenecen a su lista oficial, sin repetidos", () => {
    for (const f of FORMAT_PAGES) for (const l of f.lists) {
      expect(playlists.find((p) => p.title === l.title)?.href).toBe(l.href);
      expect(l.videos.length).toBeGreaterThan(0);
      expect(new Set(l.videos.map((v) => v.id)).size).toBe(l.videos.length);
      for (const v of l.videos) {
        expect(membership[l.title]).toContain(v.id);
        expect(videoHref(v)).toMatch(/^(\/episodios\/|https:\/\/www\.youtube\.com\/watch\?v=)[A-Za-z0-9_-]{11}$/);
      }
    }
    expect(FORMAT_PAGES.filter((f) => !f.lists.length).map((f) => f.slug)).toEqual(["investigaciones"]);
  });
  test("las fichas «que salen del formato» citan un video de esa lista; las demás van aparte", () => {
    for (const f of FORMAT_PAGES) {
      const ids = new Set(f.lists.flatMap((l) => membership[l.title]));
      const own = fichasFromFormat(f);
      for (const ficha of own) expect(ficha.fragments.some((fr) => ids.has(fr.id))).toBe(true);
      for (const ficha of fichasByTheme(f)) expect(own.includes(ficha)).toBe(false);
    }
    expect(fichasFromFormat(FORMAT_PAGES.find((f) => f.slug === "cuentos")!).length).toBeGreaterThanOrEqual(20);
    expect(FICHAS.length).toBe(40);
  });
  test("texto propio sin comedia, superlativos ni voseo; enlaces internos a rutas públicas", () => {
    for (const f of FORMAT_PAGES) {
      expect(f.intro.length).toBeGreaterThanOrEqual(2);
      expect(`${f.h1} ${f.description} ${f.intro.join(" ")} ${(f.research ?? []).map((r) => r.text).join(" ")}`).not.toMatch(BANNED);
      for (const l of [...f.links, ...(f.research ?? [])]) expect(isPublicRoute(l.href)).toBe(true);
    }
  });
  test("HTML inicial y datos estructurados con los videos y el texto", () => {
    for (const f of FORMAT_PAGES) {
      const page = pages.find((p) => p.path === f.path)!;
      expect(page.canonical).toBe(`https://www.vacilateesto.com${f.path}`);
      expect(page.bodyHtml).toContain(f.intro[0].replace(/&/g, "&amp;"));
      for (const l of f.lists) expect(page.bodyHtml).toContain(l.href);
      const graph = formatJsonLd(f)["@graph"] as { "@type": string; numberOfItems?: number }[];
      expect(graph[0]["@type"]).toBe("CollectionPage");
      if (f.lists.length) expect(graph.find((g) => g["@type"] === "ItemList")!.numberOfItems).toBe(f.lists.flatMap((l) => l.videos).length);
    }
  });
});

describe("perfiles de los conductores", () => {
  test("dos perfiles con Person, sitios personales y Instagram correctos", () => {
    expect(HOST_PROFILES.map((h) => h.slug)).toEqual([...HOST_SLUGS]);
    const [jhon, juan] = HOST_PROFILES;
    expect([jhon.name, jhon.website, jhon.instagram]).toEqual(["Jhon Da Silva", "https://jhonsnacks.com/", "https://www.instagram.com/jhonsnacks/"]);
    expect([juan.name, juan.website, juan.instagram]).toEqual(["Juan Carlos Martínez", "https://juansofa.com/", "https://www.instagram.com/juansofa/"]);
    for (const h of HOST_PROFILES) {
      expect(isPublicRoute(hostPath(h.slug))).toBe(true);
      expect(sitemap).toContain(`<loc>https://www.vacilateesto.com${hostPath(h.slug)}</loc>`);
      expect(llms).toContain(`https://www.vacilateesto.com${hostPath(h.slug)}`);
      expect(hostTitle(h).length).toBeLessThanOrEqual(70);
      expect(`${h.description} ${h.biography.join(" ")}`).not.toMatch(/John|\bcomedia\b|#1/);
      const graph = hostJsonLd(h)["@graph"] as Record<string, unknown>[];
      const person = graph.find((g) => g["@type"] === "Person")!;
      expect(person["@id"]).toBe(h.id);
      expect(person.sameAs).toEqual([h.website, h.instagram]);
      expect(graph[0]["@type"]).toBe("ProfilePage");
      const page = pages.find((p) => p.path === hostPath(h.slug))!;
      expect(page.bodyHtml).toContain(h.website);
      for (const l of h.formats) expect(isPublicRoute(l.href)).toBe(true);
    }
  });
  test("las fuentes de prensa salen del archivo y nombran a la persona", () => {
    const jhon = hostPress(HOST_PROFILES[0]);
    expect(jhon.length).toBeGreaterThanOrEqual(1);
    for (const l of jhon) expect(`${l.title} ${l.context ?? ""}`).toMatch(/jhon ?snacks/i);
  });
});
