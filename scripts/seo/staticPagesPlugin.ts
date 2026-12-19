// Plugin de build: escribe HTML inicial estático para el archivo de episodios,
// cada episodio con transcripción, el directorio de invitados y cada ficha.
// Fuentes: archivos ya generados y versionados (sin consultas en el build).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { GUESTS, guestsForEpisode } from "../../src/data/guests";
import { escapeHtml, renderStaticPage, type StaticPage } from "./staticHtml";

const SITE = "https://www.vacilateesto.com";
/** Tope de páginas estáticas (el hosting rechaza builds de más de 50.000 archivos). */
export const MAX_STATIC_PAGES = 2000;
const MAX_SCHEMA_TRANSCRIPT_CHARS = 200_000;

type IndexEntry = { id: string; title: string; date: string; duration: number | null; segments: number; words: number };

const ts = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
};
const shell = (inner: string) =>
  `<main class="container mx-auto max-w-4xl px-4 pb-16 pt-28"><nav aria-label="Secciones"><a href="/">Inicio</a> · <a href="/episodios">Episodios</a> · <a href="/invitados">Invitados</a> · <a href="/hosts">Hosts</a></nav>${inner}</main>`;
const a = (href: string, text: string) => `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>`;
const NOTICE =
  "Transcripción automática: la generó un programa a partir del audio, puede contener errores, no identifica quién habla y sus tiempos son aproximados.";

export const buildStaticPages = (root: string): StaticPage[] => {
  const index = JSON.parse(readFileSync(path.join(root, "src/data/episodeTranscripts.json"), "utf8")) as IndexEntry[];
  const pages: StaticPage[] = [];

  pages.push({
    path: "/episodios",
    title: "Episodios con transcripción | Vacílate Esto",
    description: `Archivo de ${index.length} episodios largos de Vacílate Esto con transcripción automática completa, marcas de tiempo y enlace al momento exacto en YouTube.`,
    canonical: `${SITE}/episodios`,
    bodyHtml: shell(
      `<h1>Episodios con transcripción</h1><p>${escapeHtml(NOTICE)}</p><ol>${index
        .map((e) => `<li>${a(`/episodios/${e.id}`, e.title)}</li>`)
        .join("")}</ol>`,
    ),
  });

  pages.push({
    path: "/invitados",
    title: "Invitados de Vacílate Esto | Directorio",
    description: `Directorio inicial de ${GUESTS.length} invitados de Vacílate Esto: quién estuvo, de qué se habló según cada título y enlace a cada episodio.`,
    canonical: `${SITE}/invitados`,
    bodyHtml: shell(
      `<h1>Invitados de Vacílate Esto</h1><ul>${GUESTS.map(
        (g) => `<li>${a(`/invitados/${g.slug}`, g.name)}: ${escapeHtml(g.summary)}</li>`,
      ).join("")}</ul>`,
    ),
  });

  for (const g of GUESTS) {
    const url = `${SITE}/invitados/${g.slug}`;
    pages.push({
      path: `/invitados/${g.slug}`,
      title: `${g.name} en Vacílate Esto | Invitados`,
      description: `${g.name} en Vacílate Esto: ${g.episodes.length === 1 ? "1 episodio" : `${g.episodes.length} episodios`}. ${g.summary}`.slice(0, 200),
      canonical: url,
      ogType: "profile",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": g.kind === "agrupacion" ? "MusicGroup" : "Person",
        "@id": `${url}#invitado`,
        name: g.name,
        subjectOf: g.episodes.map((e) => ({ "@type": "VideoObject", name: e.title, url: `${SITE}/episodios/${e.videoId}` })),
      },
      bodyHtml: shell(
        `<h1>${escapeHtml(g.name)}</h1><p>${escapeHtml(g.summary)}</p><h2>Episodios en Vacílate Esto</h2><ul>${g.episodes
          .map((e) => `<li>${a(`/episodios/${e.videoId}`, e.title)} — ${escapeHtml(e.topic)}</li>`)
          .join("")}</ul><p>Ficha basada únicamente en los títulos públicos de los episodios.</p>`,
      ),
    });
  }

  for (const e of index) {
    const file = path.join(root, "public/transcripciones", `${e.id}.json`);
    if (!existsSync(file)) continue;
    const { segments } = JSON.parse(readFileSync(file, "utf8")) as { segments: Array<[number, string]> };
    const url = `${SITE}/episodios/${e.id}`;
    const text = segments.map(([, t]) => t).join(" ");
    const guests = guestsForEpisode(e.id);
    pages.push({
      path: `/episodios/${e.id}`,
      title: `${e.title} | Vacílate Esto`,
      description: `Transcripción automática completa con marcas de tiempo del episodio «${e.title}» de Vacílate Esto.`.slice(0, 200),
      canonical: url,
      ogType: "video.other",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        "@id": `${url}#video`,
        name: e.title,
        description: e.title,
        thumbnailUrl: `https://i.ytimg.com/vi/${e.id}/hqdefault.jpg`,
        uploadDate: e.date,
        ...(e.duration ? { duration: `PT${e.duration}S` } : {}),
        embedUrl: `https://www.youtube.com/embed/${e.id}`,
        url,
        inLanguage: "es-VE",
        ...(text.length <= MAX_SCHEMA_TRANSCRIPT_CHARS ? { transcript: text } : {}),
      },
      bodyHtml: shell(
        `<article><h1>${escapeHtml(e.title)}</h1><p>${a(`https://www.youtube.com/watch?v=${e.id}`, "Ver en YouTube")}</p>${
          guests.length ? `<p>Invitados: ${guests.map((g) => a(`/invitados/${g.slug}`, g.name)).join(", ")}</p>` : ""
        }<h2>Transcripción del episodio</h2><p>${escapeHtml(NOTICE)}</p><ol>${segments
          .map(([s, t]) => `<li>${a(`https://www.youtube.com/watch?v=${e.id}&t=${Math.floor(s)}s`, ts(s))} ${escapeHtml(t)}</li>`)
          .join("")}</ol></article>`,
      ),
    });
  }
  return pages.slice(0, MAX_STATIC_PAGES);
};

export const staticPagesPlugin = (): Plugin => {
  let outDir = "dist";
  let root = process.cwd();
  return {
    name: "vacilate-static-pages",
    apply: "build",
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const templateFile = path.join(outDir, "index.html");
      if (!existsSync(templateFile)) return;
      const template = readFileSync(templateFile, "utf8");
      const pages = buildStaticPages(root);
      for (const page of pages) {
        const dir = path.join(outDir, page.path);
        mkdirSync(dir, { recursive: true });
        writeFileSync(path.join(dir, "index.html"), renderStaticPage(template, page));
      }
      console.log(`páginas estáticas: ${pages.length}`);
    },
  };
};
