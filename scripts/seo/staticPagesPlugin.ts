// Plugin de build: escribe HTML inicial estático para el archivo de episodios,
// cada episodio con transcripción, el directorio de invitados, cada ficha y las páginas de temas.
// Fuentes: archivos ya generados y versionados (sin consultas en el build).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { GUESTS, guestsForEpisode } from "../../src/data/guests";
import { PASSAGES, TOPICS, passageDate, passagesForTopic, passageTime, passageYoutubeUrl, topicsForEpisode, type Passage } from "../../src/data/topics";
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
  `<main class="container mx-auto max-w-4xl px-4 pb-16 pt-28"><nav aria-label="Secciones"><a href="/">Inicio</a> · <a href="/episodios">Episodios</a> · <a href="/invitados">Invitados</a> · <a href="/temas">Temas</a> · <a href="/hosts">Hosts</a></nav>${inner}</main>`;
const a = (href: string, text: string) => `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>`;
const NOTICE =
  "Transcripción automática: la generó un programa a partir del audio, puede contener errores, no identifica quién habla y sus tiempos son aproximados.";

export const buildStaticPages = (root: string): StaticPage[] => {
  const index = JSON.parse(readFileSync(path.join(root, "src/data/episodeTranscripts.json"), "utf8")) as IndexEntry[];
  const pages: StaticPage[] = [];
  const episodes = new Map(index.map((e) => [e.id, e]));
  const passageHtml = (list: Passage[]) =>
    list.filter((p) => episodes.has(p.videoId)).map((p) => {
      const e = episodes.get(p.videoId)!;
      return `<h3>${escapeHtml(p.question)}</h3><p>${escapeHtml(p.answer)}</p><p>Evidencia: ${a(`/episodios/${p.videoId}`, e.title)}, publicado el ${escapeHtml(passageDate(e.date))}. ${a(passageYoutubeUrl(p), `Ver en YouTube desde el minuto ${passageTime(p.start)}`)}</p>`;
    }).join("");

  pages.push({
    path: "/temas",
    title: "Temas de Vacílate Esto | Respuestas con episodio y minuto",
    description: `${TOPICS.length} temas del archivo de Vacílate Esto con respuestas breves y enlace al episodio y al minuto exacto en YouTube donde se conversa cada uno.`,
    canonical: `${SITE}/temas`,
    jsonLd: {
      "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${SITE}/temas#pagina`, url: `${SITE}/temas`, name: "Temas de Vacílate Esto", inLanguage: "es-VE",
      mainEntity: { "@type": "ItemList", itemListElement: TOPICS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE}/temas/${t.slug}` })) },
    },
    bodyHtml: shell(`<h1>Temas del archivo</h1><ul>${TOPICS.map((t) => `<li>${a(`/temas/${t.slug}`, t.name)}: ${escapeHtml(t.description)}</li>`).join("")}</ul>`),
  });
  for (const t of TOPICS) {
    const list = passagesForTopic(t.slug).filter((p) => episodes.has(p.videoId));
    if (!list.length) continue; // nunca una página de tema sin evidencia
    const url = `${SITE}/temas/${t.slug}`;
    const ids = [...new Set(list.map((p) => p.videoId))];
    const guests = [...new Map(ids.flatMap((id) => guestsForEpisode(id)).map((g) => [g.slug, g])).values()];
    pages.push({
      path: `/temas/${t.slug}`,
      title: `${t.name} en Vacílate Esto | Temas`,
      description: t.description,
      canonical: url,
      ogType: "article",
      jsonLd: {
        "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${url}#pagina`, url, name: `${t.name} en Vacílate Esto`, description: t.description,
        inLanguage: "es-VE", about: { "@type": "Thing", name: t.name },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: list.map((p, i) => ({
            "@type": "ListItem", position: i + 1,
            item: { "@type": "Clip", name: p.question, description: p.answer, startOffset: p.start, url: passageYoutubeUrl(p),
              isPartOf: { "@type": "VideoObject", "@id": `${SITE}/episodios/${p.videoId}#video`, name: episodes.get(p.videoId)!.title, url: `${SITE}/episodios/${p.videoId}` } },
          })),
        },
      },
      bodyHtml: shell(
        `<article><h1>${escapeHtml(t.name)}</h1><p>${escapeHtml(t.intro)}</p><h2>Preguntas y dónde se conversan</h2>${passageHtml(list)}${
          guests.length ? `<p>Invitados en estos episodios: ${guests.map((g) => a(`/invitados/${g.slug}`, g.name)).join(", ")}</p>` : ""
        }<p>Cada respuesta resume con palabras propias un tramo del episodio; no es una cita textual ni indica quién habla.</p><p>Otros temas: ${TOPICS.filter((o) => o.slug !== t.slug).map((o) => a(`/temas/${o.slug}`, o.name)).join(", ")}</p></article>`,
      ),
    });
  }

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
          .join("")}</ul>${(() => {
          const list = PASSAGES.filter((p) => g.episodes.some((e) => e.videoId === p.videoId) && episodes.has(p.videoId));
          return list.length ? `<h2>Momentos de la conversación</h2>${passageHtml(list)}` : "";
        })()}<p>Ficha basada en los títulos públicos de los episodios y en tramos revisados de su transcripción, resumidos sin citas textuales.</p>`,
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
        }${(() => {
          const topics = topicsForEpisode(e.id);
          return topics.length ? `<p>Temas relacionados: ${topics.map((t) => a(`/temas/${t.slug}`, t.name)).join(", ")}</p>` : "";
        })()}<h2>Transcripción del episodio</h2><p>${escapeHtml(NOTICE)}</p><ol>${segments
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
