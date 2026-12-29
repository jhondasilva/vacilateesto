// Plugin de build: escribe HTML inicial estático para el archivo de episodios,
// cada episodio con transcripción, el directorio de invitados, cada ficha y las páginas de temas.
// Fuentes: archivos ya generados y versionados (sin consultas en el build).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { GUESTS, guestsForEpisode } from "../../src/data/guests";
import { PASSAGES, passageDate, passagesForTopic, passageTime, passageYoutubeUrl, type Passage } from "../../src/data/topics";
import {
  ARCHIVE_TOPICS, archiveTopicBySlug, archiveTopicsForEpisode, archiveTopicsForEpisodes, passageAnchor, questionAnchor, youtubeAtSecond,
  type EpisodeArchive, type TopicArchive,
} from "../../src/data/archive";
import {
  CUENTOS, cuentoJsonLd, cuentoPath, episodePath, GUIDE, GUIDE_LINKS, guideJsonLd, minuteLabel, POSITIONING, VENEZOLANIDAD_DATE, VENEZOLANIDAD_PATH,
  youtubeAt, type Block, type Inline,
} from "../../src/data/venezolanidad";
import {
  BIBLIOTECA_DESCRIPTION, BIBLIOTECA_NAME, BIBLIOTECA_TITLE, BIBLIOTECA_NOTE, BIBLIOTECA_PATH, COLLECTION_DESCRIPTION, COLLECTION_NAME, bibliotecaJsonLd, bibliotecaPath, fragmentClock, fragmentDate, fragmentUrl,
  LIBRARY_THEMES, themeDescription, themeJsonLd, themeTitle, type Fragment,
} from "../../src/data/biblioteca";
import { AREAS, FICHA_NOTE, FICHAS, fichaLabel, areaBySlug, fichaDescription, fichaFragmentUrl, fichaJsonLd, fichaPath, fichasByArea, fichaTitle, videoTitle } from "../../src/data/fichas";
import { EXPLORE_LINKS, YOUTUBE_FORMATS, YOUTUBE_SUPPORT_LISTS } from "../../src/data/bibliotecaExtras";
import { checkedLabel, cleanTitle, fichasByTheme, fichasFromFormat, FORMAT_PAGES, formatJsonLd, formatTitle, formatUrl, videoDate, videoHref } from "../../src/data/formats";
import { HOST_PROFILES, HOST_SITE_SOURCES, hostJsonLd, hostPath, hostPress, hostTitle } from "../../src/data/hosts";
import {
  CUMBRE_ALLIES, CUMBRE_CLOSING, CUMBRE_DESCRIPTION, CUMBRE_EPISODES, CUMBRE_FINAL, CUMBRE_FINAL_CHAPTERS, CUMBRE_FINAL_CTA, CUMBRE_FINAL_FROM_START, CUMBRE_INSTITUTION,
  CUMBRE_PATH, CUMBRE_PLAYLIST, CUMBRE_SEO_TITLE, CUMBRE_THANKS, CUMBRE_URL, cumbreClock, cumbreJsonLd, cumbreWatchUrl,
} from "../../src/data/cumbre";
import { escapeHtml, renderStaticPage, type StaticPage } from "./staticHtml";
import { ARTICULOS, ARTICULOS_DATE, ARTICULOS_TRANSCRIPT_NOTE, articuloPath, articuloJsonLd } from "../../src/data/blogArticulos";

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
  `<main class="container mx-auto max-w-4xl px-4 pb-16 pt-28"><nav aria-label="Secciones"><a href="/">Inicio</a> · <a href="/biblioteca">Biblioteca</a> · <a href="/episodios">Episodios</a> · <a href="/invitados">Invitados</a> · <a href="/temas">Temas</a> · <a href="/hosts">Hosts</a> · <a href="/podcast">Podcast</a> · <a href="/cuentos">Cuentos</a> · <a href="/charlas">Charlas</a> · <a href="/marketing-edition">Marketing Edition</a> · <a href="/comiendo">Comiendo</a> · <a href="/metraje">Metraje</a> · <a href="/deportes">Deportes</a> · <a href="/investigaciones">Investigaciones</a></nav>${inner}</main>`;
const a = (href: string, text: string) => `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>`;
const NOTICE =
  "Transcripción automática: la generó un programa a partir del audio, puede contener errores, no identifica quién habla y sus tiempos son aproximados.";

const EXCERPT_NOTE =
  "Extractos literales de la transcripción automática: pueden tener errores, no indican quién habla y sus tiempos son aproximados.";
const readJson = <T,>(file: string): T | null => (existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as T) : null);
const joinNames = (names: string[]) => (names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}`);

export const buildStaticPages = (root: string): StaticPage[] => {
  const index = JSON.parse(readFileSync(path.join(root, "src/data/episodeTranscripts.json"), "utf8")) as IndexEntry[];
  const pages: StaticPage[] = [];
  const episodes = new Map(index.map((e) => [e.id, e]));
  const passageHtml = (list: Passage[]) =>
    list.filter((p) => episodes.has(p.videoId)).map((p) => {
      const e = episodes.get(p.videoId)!;
      return `<h3>${escapeHtml(p.question)}</h3><p>${escapeHtml(p.answer)}</p><p>Evidencia: ${a(`/episodios/${p.videoId}`, e.title)}, publicado el ${escapeHtml(passageDate(e.date))}. ${a(passageYoutubeUrl(p), `Ver en YouTube desde el minuto ${passageTime(p.start)}`)}</p>`;
    }).join("");

  const TOPICS = ARCHIVE_TOPICS;
  pages.push({
    path: "/temas",
    title: "Temas de Vacílate Esto | Extractos con episodio y minuto",
    description: `${TOPICS.length} temas del archivo de Vacílate Esto con extractos de episodios y shorts, y enlace al minuto exacto en YouTube donde se conversa cada uno.`,
    canonical: `${SITE}/temas`,
    jsonLd: {
      "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${SITE}/temas#pagina`, url: `${SITE}/temas`, name: "Temas de Vacílate Esto", inLanguage: "es-VE",
      mainEntity: { "@type": "ItemList", itemListElement: TOPICS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE}/temas/${t.slug}` })) },
    },
    bodyHtml: shell(`<h1>Temas del archivo</h1><p>Solo se publican temas que aparecen en varios episodios; el orden es alfabético.</p><ul>${TOPICS.map((t) => `<li>${a(`/temas/${t.slug}`, t.name)}: ${escapeHtml(t.description)}</li>`).join("")}</ul>`),
  });
  for (const t of TOPICS) {
    const list = passagesForTopic(t.slug).filter((p) => episodes.has(p.videoId));
    const data = t.generated ? readJson<TopicArchive>(path.join(root, "public/archivo/temas", `${t.slug}.json`)) : null;
    const extracts = (data?.episodes ?? []).filter((e) => episodes.has(e.id));
    if (!list.length && !extracts.length) continue; // nunca una página de tema sin evidencia
    const url = `${SITE}/temas/${t.slug}`;
    const guests = [...new Map(t.episodeIds.flatMap((id) => guestsForEpisode(id)).map((g) => [g.slug, g])).values()];
    const related = data?.related.length ? data.related : TOPICS.filter((o) => o.curated && o.slug !== t.slug);
    const clips = [
      ...list.map((p) => ({ "@type": "Clip", name: p.question, description: p.answer, startOffset: p.start, url: passageYoutubeUrl(p),
        isPartOf: { "@type": "VideoObject", "@id": `${SITE}/episodios/${p.videoId}#video`, name: episodes.get(p.videoId)!.title, url: `${SITE}/episodios/${p.videoId}` } })),
      ...extracts.map((e) => ({ "@type": "Clip", name: e.h, description: e.x, startOffset: e.t, url: `${SITE}/episodios/${e.id}#${passageAnchor(e.t)}`,
        isPartOf: { "@type": "VideoObject", "@id": `${SITE}/episodios/${e.id}#video`, name: e.title, url: `${SITE}/episodios/${e.id}` } })),
    ];
    pages.push({
      path: `/temas/${t.slug}`,
      title: `${t.name} en Vacílate Esto | Temas`,
      description: t.description,
      canonical: url,
      ogType: "article",
      jsonLd: {
        "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${url}#pagina`, url, name: `${t.name} en Vacílate Esto`, description: t.description,
        inLanguage: "es-VE", about: { "@type": "Thing", name: t.name },
        mainEntity: { "@type": "ItemList", itemListElement: clips.map((item, i) => ({ "@type": "ListItem", position: i + 1, item })) },
      },
      bodyHtml: shell(
        `<article><h1>${escapeHtml(t.name)}</h1><p>${escapeHtml(t.intro)}</p>${list.length ? `<h2>Preguntas y dónde se conversan</h2>${passageHtml(list)}` : ""}${
          extracts.length
            ? `<h2>Dónde aparece en los episodios</h2><p>${escapeHtml(EXCERPT_NOTE)}</p>${extracts.map((e) =>
                `<h3>${a(`/episodios/${e.id}#${passageAnchor(e.t)}`, e.title)}</h3><p>${escapeHtml(passageDate(e.date))} · ${escapeHtml(e.h)}</p><p>${escapeHtml(e.x)}</p><p>${a(youtubeAtSecond(e.id, e.t), `Ver en YouTube desde el minuto ${ts(e.t)}`)}</p>`).join("")}`
            : ""
        }${
          data?.moreEpisodes.length
            ? `<h3>Más episodios donde aparece el tema</h3><ul>${data.moreEpisodes.filter((e) => episodes.has(e.id)).map((e) => `<li>${a(`/episodios/${e.id}#${passageAnchor(e.t)}`, e.title)}</li>`).join("")}</ul>`
            : ""
        }${
          data?.shorts.length
            ? `<h2>Shorts relacionados</h2><ul>${data.shorts.map((sh) => `<li><h3>${escapeHtml(sh.title)}</h3><p>${escapeHtml(passageDate(sh.date))}</p><p>${escapeHtml(sh.x)}</p><p>${a(youtubeAtSecond(sh.id, sh.t), `Ver en YouTube desde el minuto ${ts(sh.t)}`)}</p></li>`).join("")}</ul>`
            : ""
        }<h2>Temas e invitados relacionados</h2><p>${related.map((o) => a(`/temas/${o.slug}`, o.name)).join(", ")}</p>${
          guests.length ? `<p>Invitados en episodios con este tema: ${guests.map((g) => a(`/invitados/${g.slug}`, g.name)).join(", ")}</p>` : ""
        }${list.length ? "<p>Las preguntas con respuesta resumen con palabras propias un tramo revisado; no son citas textuales.</p>" : ""}<p>${a("/temas", "Todos los temas")}</p></article>`,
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
        })()}${(() => {
          const topics = archiveTopicsForEpisodes(g.episodes.map((e) => e.videoId));
          return topics.length ? `<p>Temas con extractos en sus episodios: ${topics.map((t) => a(`/temas/${t.slug}`, t.name)).join(", ")}</p>` : "";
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
    const topics = archiveTopicsForEpisode(e.id);
    const archive = readJson<EpisodeArchive>(path.join(root, "public/archivo/episodios", `${e.id}.json`));
    const passages = archive?.passages ?? [];
    const about = topics.length ? ` Con pasajes sobre ${joinNames(topics.slice(0, 3).map((t) => t.name.toLowerCase()))}.` : "";
    pages.push({
      path: `/episodios/${e.id}`,
      title: `${e.title} | Vacílate Esto`,
      description: `«${e.title.length > 80 ? `${e.title.slice(0, 79).trimEnd()}…` : e.title}»: transcripción automática con marcas de tiempo.${about}`,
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
        ...(passages.length ? { hasPart: passages.map((p) => ({ "@type": "Clip", name: p.h, startOffset: p.t, url: `${url}#${passageAnchor(p.t)}`, sameAs: youtubeAtSecond(e.id, p.t) })) } : {}),
      },
      bodyHtml: shell(
        `<article><h1>${escapeHtml(e.title)}</h1><p>${a(`https://www.youtube.com/watch?v=${e.id}`, "Ver en YouTube")}</p>${
          guests.length ? `<p>Invitados: ${guests.map((g) => a(`/invitados/${g.slug}`, g.name)).join(", ")}</p>` : ""
        }${topics.length ? `<p>Temas relacionados: ${topics.map((t) => a(`/temas/${t.slug}`, t.name)).join(", ")}</p>` : ""}${
          passages.length
            ? `<h2>Pasajes del episodio</h2><p>${escapeHtml(EXCERPT_NOTE)}</p><ol>${passages.map((p) => `<li>${a(`#${passageAnchor(p.t)}`, p.h)} · ${ts(p.t)}</li>`).join("")}</ol>${passages.map((p) => {
                const topic = p.topic ? archiveTopicBySlug(p.topic) : undefined;
                return `<h3 id="${passageAnchor(p.t)}">${escapeHtml(p.h)}</h3><p>${escapeHtml(p.x)}</p><p>${a(youtubeAtSecond(e.id, p.t), `Ver en YouTube desde el minuto ${ts(p.t)}`)}${topic ? ` · ${a(`/temas/${topic.slug}`, `Más sobre ${topic.name}`)}` : ""}</p>`;
              }).join("")}`
            : ""
        }${
          archive?.questions.length
            ? `<h2>Preguntas que aparecen en la conversación</h2><p>Preguntas tal como quedaron en la transcripción automática y lo que se dice justo después.</p>${archive.questions.map((q) =>
                `<h3 id="${questionAnchor(q.t)}">${escapeHtml(q.q)}</h3><p>${escapeHtml(q.a)}</p><p>${a(youtubeAtSecond(e.id, q.t), `Ver en YouTube desde el minuto ${ts(q.t)}`)}</p>`).join("")}`
            : ""
        }${
          archive?.related.length
            ? `<h2>Episodios relacionados</h2><ul>${archive.related.filter((r) => episodes.has(r.id)).map((r) => `<li>${a(`/episodios/${r.id}`, r.title)}</li>`).join("")}</ul>`
            : ""
        }<h2>Transcripción del episodio</h2><p>${escapeHtml(NOTICE)}</p><ol>${segments
          .map(([s, t]) => `<li>${a(`https://www.youtube.com/watch?v=${e.id}&t=${Math.floor(s)}s`, ts(s))} ${escapeHtml(t)}</li>`)
          .join("")}</ol></article>`,
      ),
    });
  }
  // Guía de venezolanidad y sus cuentos: el mismo texto que muestran las páginas.
  const inlineHtml = (i: Inline) => (typeof i === "string" ? escapeHtml(i) : "em" in i ? `<em>${escapeHtml(i.em)}</em>` : a(i.href, i.t));
  const blocksHtml = (blocks: Block[]) =>
    blocks.map((b) => ("h2" in b ? `<h2 id="${escapeHtml(b.id)}">${escapeHtml(b.h2)}</h2>` : `<p>${b.p.map(inlineHtml).join("")}</p>`)).join("");
  const editorial: StaticPage[] = [{
    path: VENEZOLANIDAD_PATH,
    title: GUIDE.seoTitle,
    description: GUIDE.description,
    canonical: `${SITE}${VENEZOLANIDAD_PATH}`,
    ogType: "article",
    jsonLd: guideJsonLd(),
    bodyHtml: shell(
      `<article><h1>${escapeHtml(GUIDE.h1)}</h1><p>${escapeHtml(POSITIONING)}</p><p>${escapeHtml(GUIDE.audienceNote)}</p><h2>Un cuento se echa</h2>${blocksHtml(GUIDE.cuento)}<h2>Tres cuentos para la sobremesa</h2><ul>${CUENTOS.map(
        (c) => `<li>${a(cuentoPath(c.slug), c.h1)}: ${escapeHtml(c.excerpt)} ${c.sources.map((s) => `${a(episodePath(s.videoId), s.title)}, ${a(youtubeAt(s.videoId, s.start), `minuto ${minuteLabel(s.start)}`)}`).join(" · ")}</li>`,
      ).join("")}</ul><h2>Cómo armaba el cuento Valentina Quintero</h2>${blocksHtml(GUIDE.valentina)}<h2>De dónde salen estos textos</h2>${blocksHtml(GUIDE.method)}<h2>Sigue por aquí</h2><ul>${GUIDE_LINKS.map((l) => `<li>${a(l.href, l.label)}</li>`).join("")}</ul></article>`,
    ),
  }];
  // Podcast en la Cumbre: cierre de la trilogía, episodio final con capítulos y agradecimiento.
  editorial.push({
    path: CUMBRE_PATH, title: CUMBRE_SEO_TITLE, description: CUMBRE_DESCRIPTION, canonical: CUMBRE_URL, jsonLd: cumbreJsonLd(),
    bodyHtml: shell(
      `<article><h1>Podcast en la Cumbre: ${escapeHtml(CUMBRE_CLOSING.title.toLowerCase())}</h1>${CUMBRE_CLOSING.paragraphs.map((x) => `<p>${escapeHtml(x)}</p>`).join("")}<p>${escapeHtml(CUMBRE_CLOSING.signature)}</p><h2>Episodio final: ${escapeHtml(CUMBRE_FINAL.title)}</h2><p>Estrenado el ${escapeHtml(CUMBRE_FINAL.premiere)}. ${a(CUMBRE_FINAL_CTA, "Ver el episodio final")} · ${a(CUMBRE_FINAL_FROM_START, "Verlo desde el inicio")}</p><h3>Capítulos del episodio</h3><ol>${CUMBRE_FINAL_CHAPTERS.map((c) => `<li>${a(cumbreWatchUrl(CUMBRE_FINAL.videoId, c.start), cumbreClock(c.start))} ${escapeHtml(c.title)}</li>`).join("")}</ol><h2>Los tres episodios</h2><ul>${CUMBRE_EPISODES.map((e) => `<li>${a(cumbreWatchUrl(e.videoId), `Episodio ${e.number}: ${e.mountain} (${e.altitude})`)}. ${escapeHtml(e.summary)} Estrenado el ${escapeHtml(e.premiere)}.</li>`).join("")}</ul><p>${a(CUMBRE_PLAYLIST, "Lista oficial de Podcast en la Cumbre en YouTube")}</p><h2>${escapeHtml(CUMBRE_THANKS.title)}</h2><p>${escapeHtml(CUMBRE_THANKS.intro)}</p><p>${escapeHtml(CUMBRE_THANKS.team)}</p><p>${escapeHtml(CUMBRE_THANKS.allies)}</p><ul>${CUMBRE_ALLIES.map((x) => `<li>${x.url ? a(x.url, x.name) : escapeHtml(x.name)}</li>`).join("")}</ul><p>${escapeHtml(CUMBRE_INSTITUTION.text)} ${a(CUMBRE_INSTITUTION.url, `Sitio de ${CUMBRE_INSTITUTION.name}`)}</p><p>${escapeHtml(CUMBRE_THANKS.audience)}</p><p>${a("/blog/podcast-en-la-cumbre-pico-bolivar-cronica", "La crónica del Pico Bolívar")}</p></article>`,
    ),
  });
  for (const c of CUENTOS) {
    const url = `${SITE}${cuentoPath(c.slug)}`;
    editorial.push({
      path: cuentoPath(c.slug),
      title: c.seoTitle,
      description: c.description,
      canonical: url,
      ogType: "article",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Article", "@id": `${url}#articulo`, headline: c.h1, description: c.description, url, inLanguage: "es-VE", datePublished: VENEZOLANIDAD_DATE,
            dateModified: VENEZOLANIDAD_DATE, keywords: c.keywords, articleSection: "Venezolanidad", image: [`${SITE}/og-image.png`],
            author: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Vacílate Esto", url: `${SITE}/` },
            publisher: { "@type": "Organization", name: "Vacílate Esto", url: SITE }, mainEntityOfPage: { "@type": "WebPage", "@id": url },
          },
          (({ "@context": _context, ...rest }) => rest)(cuentoJsonLd(c)),
        ],
      },
      bodyHtml: shell(
        `<article><p>${a("/blog", "Blog")} · ${a(VENEZOLANIDAD_PATH, GUIDE.h1)}</p><h1>${escapeHtml(c.h1)}</h1>${blocksHtml(c.blocks)}<blockquote><p>${escapeHtml(c.question)}</p></blockquote><h2>De dónde sale este cuento</h2><ul>${c.sources.map(
          (s) => `<li>${a(episodePath(s.videoId), s.title)}, publicado el ${escapeHtml(s.published)}. ${a(youtubeAt(s.videoId, s.start), `Ver en YouTube desde el minuto ${minuteLabel(s.start)}`)}</li>`,
        ).join("")}</ul><p>El texto resume esos tramos con palabras nuestras y no lleva citas textuales. La transcripción de cada episodio es automática y puede tener errores.</p><h2>Más cuentos para la sobremesa</h2><ul>${CUENTOS.filter((o) => o.slug !== c.slug).map((o) => `<li>${a(cuentoPath(o.slug), o.h1)}</li>`).join("")}<li>${a(VENEZOLANIDAD_PATH, GUIDE.h1)}</li></ul></article>`,
      ),
    });
  }
  // Artículos editoriales: el mismo contenido, fuentes y pasajes que la página React.
  for (const article of ARTICULOS) {
    const url = `${SITE}${articuloPath(article.slug)}`;
    const content = article.blocks.map((b) => "h2" in b
      ? `<h2 id="${escapeHtml(b.id)}">${escapeHtml(b.h2)}</h2>`
      : "ul" in b ? `<ul>${b.ul.map((li) => `<li>${li.map(inlineHtml).join("")}</li>`).join("")}</ul>`
      : `<p>${b.p.map(inlineHtml).join("")}</p>`).join("");
    editorial.push({
      path: articuloPath(article.slug), title: article.seoTitle, description: article.description, canonical: url, ogType: "article",
      jsonLd: { "@context": "https://schema.org", "@graph": [
        { "@type": "Article", "@id": `${url}#articulo`, headline: article.h1, description: article.description, url,
          inLanguage: "es-VE", datePublished: ARTICULOS_DATE, dateModified: ARTICULOS_DATE,
          articleSection: article.category, keywords: article.keywords, image: [`${SITE}/og-image.png`],
          author: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Vacílate Esto", url: SITE },
          publisher: { "@type": "Organization", name: "Vacílate Esto", url: SITE }, mainEntityOfPage: { "@type": "WebPage", "@id": url } },
        (({ "@context": _context, ...rest }) => rest)(articuloJsonLd(article)),
      ] },
      bodyHtml: shell(`<article><p>${a("/blog", "Blog")}</p><h1>${escapeHtml(article.h1)}</h1>${content}
        <h2 id="fragmentos">Lo que se dijo, tal cual</h2><p>${escapeHtml(ARTICULOS_TRANSCRIPT_NOTE)}</p>
        ${article.fragments.map((f) => `<blockquote><p>«${escapeHtml(f.text)}»</p><footer>${f.kind === "episodio" ? a(episodePath(f.videoId), f.title) : escapeHtml(f.title)} · ${a(youtubeAt(f.videoId, f.start), `Oír en YouTube desde el minuto ${minuteLabel(f.start)}`)}</footer></blockquote>`).join("")}
        <h2 id="fuentes">Fuentes</h2><ul>${article.sources.map((source) => `<li>${a(episodePath(source.videoId), source.title)}, publicado en ${escapeHtml(source.published)}. ${a(youtubeAt(source.videoId, source.start), `Ver desde el minuto ${minuteLabel(source.start)}`)}.</li>`).join("")}
        ${article.external.map((e) => `<li>${a(e.href, e.label)}. ${escapeHtml(e.note)}</li>`).join("")}</ul>
        ${article.disclosure ? `<p><strong>Transparencia:</strong> ${escapeHtml(article.disclosure)}</p>` : ""}
        <h2 id="sigue">Sigue por aquí</h2><ul>${article.related.map((r) => `<li>${a(r.href, r.label)}</li>`).join("")}</ul></article>`),
    });
  }
  // Biblioteca digital de la venezolanidad: portada y un HTML por tema con sus primeros fragmentos.
  const fragmentHtml = (f: Fragment) =>
    `<li><h3>${f.kind === "episodio" ? a(`/episodios/${f.id}`, f.title) : escapeHtml(f.title)}</h3><p>${f.kind === "episodio" ? "Episodio" : "Short"} · ${escapeHtml(fragmentDate(f.date))} · minuto ${fragmentClock(f.t)}</p><blockquote><p>${escapeHtml(f.x)}</p></blockquote><p>${a(fragmentUrl(f), `Oír desde el minuto ${fragmentClock(f.t)}`)}</p></li>`;
  editorial.push({
    path: BIBLIOTECA_PATH,
    title: BIBLIOTECA_TITLE,
    description: BIBLIOTECA_DESCRIPTION,
    canonical: `${SITE}${BIBLIOTECA_PATH}`,
    jsonLd: bibliotecaJsonLd(),
    bodyHtml: shell(
      `<h1>${escapeHtml(BIBLIOTECA_NAME)}</h1><p>${escapeHtml(BIBLIOTECA_DESCRIPTION)}</p><nav>${a("#explorar-temas", "Explorar por tema")} · ${a("#explorar-formatos", "Explorar por formato")}</nav><h2 id="explorar-temas">Explorar por tema</h2>${AREAS.map(
        (area) => `<section id="${area.slug}"><h2>${escapeHtml(area.name)}</h2><p>${escapeHtml(area.summary)}</p><ul>${fichasByArea(area.slug).map((f) => `<li><h3>${a(fichaPath(f.slug), f.title)}</h3><p>${escapeHtml(fichaLabel(f))}. ${escapeHtml(f.question)}</p></li>`).join("")}</ul></section>`,
      ).join("")}<section id="coleccion-venezolanidad"><h2>${escapeHtml(COLLECTION_NAME)}</h2><p>${escapeHtml(COLLECTION_DESCRIPTION)} ${escapeHtml(BIBLIOTECA_NOTE)}</p><ul>${LIBRARY_THEMES.map(
        (t) => `<li><h3>${a(bibliotecaPath(t.slug), t.name)}</h3><p>${escapeHtml(t.summary)} ${t.total} fragmentos.</p>${t.preview[0] ? `<blockquote><p>${escapeHtml(t.preview[0].x)}</p></blockquote>` : ""}</li>`,
      ).join("")}</ul></section><section><h2>Más de gastronomía, viajes y deportes</h2><ul>${EXPLORE_LINKS.map((g) => `<li>${escapeHtml(g.name)}: ${g.links.map((l) => a(l.href, l.label)).join(" · ")}</li>`).join("")}</ul></section><section id="explorar-formatos"><h2>Explorar por formato</h2><p>Las listas del canal recorren distintos temas y lugares.</p><ul>${YOUTUBE_FORMATS.map((f) => `<li><h3>${escapeHtml(f.name)}</h3><p>${escapeHtml(f.text)}</p>${a(f.href, f.cta)}${f.siteLink ? ` · ${a(f.siteLink.href, f.siteLink.label)}` : ""}</li>`).join("")}</ul><h3>Listas de apoyo</h3><p>Streaming y Promos se consultan aparte de los temas y formatos editoriales.</p><ul>${YOUTUBE_SUPPORT_LISTS.map((f) => `<li>${a(f.href, f.cta)}</li>`).join("")}</ul></section><p>${a("/temas", "Todos los temas del archivo")} · ${a("/buscador", "Buscador")} · ${a(VENEZOLANIDAD_PATH, GUIDE.h1)}</p>`,
    ),
  });
  // Páginas de formato: texto propio, videos reales de la lista oficial, fichas y enlaces de colección.
  const fichaItems = (list: typeof FICHAS) => `<ul>${list.map((x) => `<li><h3>${a(fichaPath(x.slug), x.title)}</h3><p>${escapeHtml(x.question)}</p></li>`).join("")}</ul>`;
  for (const f of FORMAT_PAGES) {
    const own = fichasFromFormat(f);
    const themed = fichasByTheme(f);
    editorial.push({
      path: f.path, title: formatTitle(f), description: f.description, canonical: formatUrl(f), jsonLd: formatJsonLd(f),
      bodyHtml: shell(
        `<article><h1>${escapeHtml(f.h1)}</h1>${f.intro.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}${
          f.research ? `<h2>Trabajos publicados</h2><ul>${f.research.map((r) => `<li><h3>${a(r.href, r.title)}</h3><p>${escapeHtml(r.text)}</p></li>`).join("")}</ul>` : ""
        }${own.length ? `<h2>Fichas que salen de ${escapeHtml(f.name)}</h2>${fichaItems(own)}` : ""}${f.lists.map((l) =>
          `<section><h2>${escapeHtml(f.lists.length > 1 ? l.name : `Videos recientes de ${l.name}`)}</h2><p>${l.videos.length < l.total ? `Los ${l.videos.length} más recientes de ${l.total} videos públicos` : `${l.total} videos públicos`} de la lista oficial «${escapeHtml(l.title)}», comprobada el ${escapeHtml(checkedLabel())}.</p><ul>${
            l.videos.map((v) => `<li>${a(videoHref(v), cleanTitle(v.title))} · ${escapeHtml(videoDate(v.date))}</li>`).join("")
          }</ul><p>${a(l.href, `Ver la lista completa de ${l.name} en YouTube`)}</p></section>`).join("")}${
          themed.length ? `<h2>Del mismo tema en la biblioteca</h2>${fichaItems(themed)}` : ""
        }<h2>Sigue por aquí</h2><ul>${f.links.map((r) => `<li>${a(r.href, r.label)}</li>`).join("")}</ul><h2>Otros formatos</h2><ul>${
          FORMAT_PAGES.filter((o) => o.slug !== f.slug).map((o) => `<li>${a(o.path, o.name)}</li>`).join("")}</ul></article>`,
      ),
    });
  }
  // Perfiles de los conductores: biografía publicada, sitios personales y fuentes del archivo de prensa.
  for (const h of HOST_PROFILES) {
    const press = hostPress(h);
    editorial.push({
      path: hostPath(h.slug), title: hostTitle(h), description: h.description, canonical: `${SITE}${hostPath(h.slug)}`, ogType: "profile", jsonLd: hostJsonLd(h),
      bodyHtml: shell(
        `<article><p>${a("/hosts", "Hosts")}</p><h1>${escapeHtml(h.name)}</h1><p>${escapeHtml(h.alias)} · ${escapeHtml(h.jobTitle)}</p><h2>Quién es</h2>${h.biography.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}<ul><li>${a(h.website, `Web personal: ${h.website.replace("https://", "").replace(/\/$/, "")}`)}</li><li>${a(h.instagram, "Instagram personal")}</li></ul><h2>Dónde ver a ${escapeHtml(h.firstName)}</h2><ul>${
          h.formats.map((x) => `<li>${a(x.href, x.label)}</li>`).join("")}</ul><h2>Fuentes</h2>${
          press.length ? `<h3>En medios</h3><ul>${press.map((l) => `<li>${a(l.url, l.title)} (${escapeHtml(l.outlet)})</li>`).join("")}</ul>` : ""
        }<h3>En este sitio</h3><ul>${HOST_SITE_SOURCES.map((x) => `<li>${a(x.href, x.label)}</li>`).join("")}</ul><p>${
          HOST_PROFILES.filter((o) => o.slug !== h.slug).map((o) => a(hostPath(o.slug), `${o.name} (${o.alias})`)).join("")}</p></article>`,
      ),
    });
  }
  // Fichas individuales: pregunta, respuesta, relato y fragmentos literales con enlace al minuto.
  for (const f of FICHAS) {
    const area = areaBySlug(f.area);
    editorial.push({
      path: fichaPath(f.slug),
      title: fichaTitle(f),
      description: fichaDescription(f),
      canonical: `${SITE}${fichaPath(f.slug)}`,
      ogType: "article",
      jsonLd: fichaJsonLd(f),
      bodyHtml: shell(
        `<article><p>${a(BIBLIOTECA_PATH, BIBLIOTECA_NAME)} · ${a(`${BIBLIOTECA_PATH}#${area.slug}`, area.name)} · ${escapeHtml(fichaLabel(f))}</p><h1>${escapeHtml(f.title)}</h1><h2>${escapeHtml(f.question)}</h2><p>${escapeHtml(f.answer)}</p><h2>Cómo lo contamos</h2><p>${escapeHtml(f.entry)}</p>${f.explanation.map((x) => `<p>${escapeHtml(x)}</p>`).join("")}<h2>En la mesa</h2><p>${escapeHtml(f.anecdote)}</p><h2>Tal como se dijo</h2><ol>${f.fragments.map(
          (x) => `<li><h3>${x.kind === "episodio" ? a(`/episodios/${x.id}`, videoTitle(x.title)) : escapeHtml(videoTitle(x.title))}</h3><p>${x.kind === "episodio" ? "Episodio" : "Short"} · ${escapeHtml(fragmentDate(x.date))} · minuto ${fragmentClock(x.t)}</p><blockquote><p>${escapeHtml(x.x)}</p></blockquote><p>${a(fichaFragmentUrl(x), `Ver en YouTube desde el minuto ${fragmentClock(x.t)}`)}</p></li>`,
        ).join("")}</ol><p>${escapeHtml(FICHA_NOTE)}${f.disclosure ? ` ${escapeHtml(f.disclosure)}` : ""}</p><h2>Sigue por aquí</h2><ul>${f.related.map((r) => `<li>${a(r.href, r.label)}</li>`).join("")}${fichasByArea(f.area).filter((o) => o.slug !== f.slug).map((o) => `<li>${a(fichaPath(o.slug), o.title)}</li>`).join("")}</ul></article>`,
      ),
    });
  }
  for (const t of LIBRARY_THEMES) {
    editorial.push({
      path: bibliotecaPath(t.slug),
      title: themeTitle(t),
      description: themeDescription(t),
      canonical: `${SITE}${bibliotecaPath(t.slug)}`,
      ogType: "article",
      jsonLd: themeJsonLd(t),
      bodyHtml: shell(
        `<article><p>${a(BIBLIOTECA_PATH, BIBLIOTECA_NAME)} · ${escapeHtml(COLLECTION_NAME)}</p><h1>${escapeHtml(t.name)}</h1>${t.intro.map((x) => `<p>${escapeHtml(x)}</p>`).join("")}<h2>Fragmentos de las transcripciones</h2><p>${escapeHtml(BIBLIOTECA_NOTE)} Aquí van los primeros ${t.preview.length} de ${t.total}.</p><ol>${t.preview.map(fragmentHtml).join("")}</ol><h2>Artículos relacionados</h2><ul>${t.articles.map((l) => `<li>${a(l.href, l.label)}</li>`).join("")}</ul><h2>Sigue por aquí</h2><ul>${t.related.map((l) => `<li>${a(l.href, l.label)}</li>`).join("")}</ul><h2>Otros temas de la biblioteca</h2><p>${LIBRARY_THEMES.filter((o) => o.slug !== t.slug).map((o) => a(bibliotecaPath(o.slug), o.name)).join(", ")}</p></article>`,
      ),
    });
  }
  // Van primero para que el tope de páginas nunca las deje fuera.
  return [...editorial, ...pages].slice(0, MAX_STATIC_PAGES);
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
