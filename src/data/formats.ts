/**
 * Páginas públicas de formato: /podcast, /charlas, /marketing-edition, /cuentos, /comiendo, /metraje,
 * /deportes e /investigaciones. Módulo sin dependencias de React: lo leen las páginas, el HTML inicial,
 * la portada, el buscador y las pruebas.
 * Los videos de cada formato salen solo de su lista oficial de YouTube (src/data/formatVideos.json,
 * generado por scripts/seo/build-format-videos.mjs); nunca se deduce la pertenencia por título o tema.
 */
import playlists from "./channelPlaylists.json";
import formatVideos from "./formatVideos.json";
import transcripts from "./episodeTranscripts.json";
import { FICHAS, fichaPath, fichasByArea, type AreaSlug, type Ficha } from "./fichas";

const SITE = "https://www.vacilateesto.com";
export interface FormatVideo { id: string; title: string; date: string; kind: string; dur: number }
interface PlaylistData { listId: string; complete: boolean; listed: number; total: number; fichaIds: string[]; videos: FormatVideo[] }
const DATA = formatVideos.playlists as Record<string, PlaylistData>;
export const FORMATS_CHECKED_AT = formatVideos.checkedAt;
const WITH_TRANSCRIPT = new Set((transcripts as { id: string }[]).map((e) => e.id));

export interface FormatLink { label: string; href: string }
export interface FormatList { title: string; name: string; href: string; total: number; videos: FormatVideo[]; fichaIds: string[] }
export interface ResearchItem { title: string; href: string; text: string }
export interface FormatPage {
  slug: string; path: string; name: string; h1: string; kicker: string; description: string; intro: string[];
  /** Listas oficiales del canal que alimentan la página. */
  lists: FormatList[];
  /** Áreas de la biblioteca que acompañan el formato por tema (no por pertenencia a la lista). */
  areas: AreaSlug[];
  links: FormatLink[];
  research?: ResearchItem[];
}

function list(title: string, name: string): FormatList {
  const playlist = playlists.find((p) => p.title === title);
  const data = DATA[title];
  if (!playlist || !data) throw new Error(`Falta la lista verificada: ${title}`);
  return { title, name, href: playlist.href, total: data.total, videos: data.videos, fichaIds: data.fichaIds };
}
const tema = (slug: string, label: string): FormatLink => ({ label: `Tema: ${label}`, href: `/temas/${slug}` });

export const FORMAT_PAGES: FormatPage[] = [
  {
    slug: "podcast", path: "/podcast", name: "Podcast", h1: "Vacílate Esto Podcast", kicker: "Formato · conversaciones largas",
    description: "El podcast de Vacílate Esto: Juan y Jhon conversan largo sobre historias, misterios y curiosidades de Venezuela y del mundo. Episodios, transcripciones y lista oficial.",
    intro: [
      "Con el podcast empezó todo en Caracas en 2020: Juan y Jhon sentados a conversar sin apuro sobre una historia, un misterio o una curiosidad que alguno trajo a la mesa. Unas veces el cuento es venezolano y otras viene de muy lejos.",
      "Hoy el podcast es uno de varios formatos de Vacílate Esto. Aquí están sus episodios más recientes según la lista oficial del canal; los que tienen transcripción se pueden leer completos en el sitio y buscar por frase.",
    ],
    lists: [list("Vacílate Esto Podcast", "Vacílate Esto Podcast")],
    areas: ["historias-y-personajes"],
    links: [
      { label: "Todos los episodios con transcripción", href: "/episodios" },
      { label: "Buscar una frase en los episodios", href: "/buscador" },
      { label: "Temas del archivo", href: "/temas" },
      { label: "Charlas: conversaciones con invitados", href: "/charlas" },
      { label: "El Podcast Eterno", href: "/podcast-eterno" },
      { label: "Podcast en la Cumbre", href: "/podcast-en-la-cumbre" },
    ],
  },
  {
    slug: "charlas", path: "/charlas", name: "Charlas", h1: "Charlas: conversaciones con invitados", kicker: "Formato · invitados",
    description: "Charlas de Vacílate Esto: conversaciones de Juan y Jhon con invitados. Videos de la lista oficial, fichas de invitados y episodios con transcripción.",
    intro: [
      "En Charlas se sienta alguien más a la mesa. Juan y Jhon conversan con una persona invitada sobre su oficio y sus cuentos, con el mismo tono de sobremesa del resto de la casa.",
      "Esta página reúne los videos más recientes de la lista oficial de Charlas. Cada invitado con ficha en el sitio tiene sus episodios enlazados desde el directorio de invitados.",
    ],
    lists: [list("Vacílate Esto Charlas", "Charlas")],
    areas: [],
    links: [
      { label: "Directorio de invitados", href: "/invitados" },
      { label: "Todos los episodios con transcripción", href: "/episodios" },
      tema("creacion-de-contenido", "Creación de contenido"),
      tema("emprendimiento-y-negocios", "Emprendimiento y negocios"),
      { label: "Vacílate Esto Podcast", href: "/podcast" },
    ],
  },
  {
    slug: "marketing-edition", path: "/marketing-edition", name: "Marketing Edition", h1: "Marketing Edition: publicidad, marcas y tendencias", kicker: "Formato · marketing",
    description: "Marketing Edition de Vacílate Esto: conversaciones sobre publicidad, marcas y tendencias con casos de Venezuela y del mundo. Lista oficial, fichas y temas.",
    intro: [
      "Marketing Edition es la mesa donde hablamos de publicidad, marcas y tendencias. Los dos venimos de ese oficio, así que aquí los casos se cuentan desde adentro: qué se quiso hacer, qué salió y qué quedó en la memoria de la gente.",
      "Se conversa de marcas venezolanas y también de campañas de otros países, del Super Bowl a los Oscar. Abajo están los episodios recientes de la lista oficial y las fichas de la biblioteca sobre marketing.",
    ],
    lists: [list("Vacílate Esto Marketing Edition", "Marketing Edition")],
    areas: ["marketing"],
    links: [
      { label: "Colección: Publicidad y marcas", href: "/biblioteca/publicidad-y-marcas" },
      tema("publicidad", "Publicidad"),
      tema("marcas-y-branding", "Marcas y branding"),
      tema("marketing-y-estrategia", "Marketing y estrategia"),
      tema("marketing-de-influencia", "Marketing de influencia"),
      { label: "Marcas venezolanas que viven en la memoria", href: "/blog/marcas-venezolanas-nostalgicas" },
      { label: "FALI: la espera tecnológica y las ideas", href: "/fali" },
    ],
  },
  {
    slug: "cuentos", path: "/cuentos", name: "Cuentos", h1: "Cuentos: historias cortas de todo el mundo", kicker: "Formato · videos cortos",
    description: "Cuentos de Vacílate Esto: videos cortos de cultura pop e historias de todo el mundo, de Pac-Man al pan de jamón. Lista oficial y fichas con el fragmento literal.",
    intro: [
      "Un Cuento dura lo que dura una buena anécdota: de dónde salió un plato, por qué un teclado tiene las letras en ese orden, qué pasó con una película que casi se pierde. Es el formato corto de Vacílate Esto, y recorre cultura pop e historias de todo el mundo, Venezuela incluida.",
      "De varios Cuentos salen fichas de la biblioteca: cada una responde una pregunta, explica cómo lo contamos y deja el fragmento literal con su enlace al video. Abajo están esas fichas y los Cuentos más recientes de la lista oficial.",
    ],
    lists: [list("Vacílate Esto Cuentos", "Cuentos")],
    areas: ["cultura-pop"],
    links: [
      { label: "Biblioteca de Vacílate Esto", href: "/biblioteca" },
      { label: "Guía: ¿Qué tiene de venezolano echar un cuento?", href: "/venezolanidad" },
      tema("cine-y-series", "Cine y series"),
      tema("videojuegos-y-esports", "Videojuegos y esports"),
      { label: "Buscar una frase en episodios y shorts", href: "/buscador" },
    ],
  },
  {
    slug: "comiendo", path: "/comiendo", name: "Comiendo", h1: "Comiendo: rutas gastronómicas", kicker: "Formato · gastronomía",
    description: "Comiendo de Vacílate Esto: rutas gastronómicas con lugares, platos y experiencias alrededor de la comida. Lista oficial, fichas y guías.",
    intro: [
      "En Comiendo salimos a comer con un plan: una ruta, varias paradas y la conversación que se arma entre un plato y otro. En la lista están, por ejemplo, las paradas de la Ruta del BBQ en Texas.",
      "Aquí están los videos recientes de la lista oficial, junto a las fichas de gastronomía de la biblioteca, que cuentan de dónde vienen platos como el pan de jamón, la guasacaca o la ensalada César.",
    ],
    lists: [list("Vacílate Esto Comiendo", "Comiendo")],
    areas: ["gastronomia"],
    links: [
      { label: "Colección: Gastronomía", href: "/biblioteca/gastronomia" },
      tema("gastronomia-venezolana", "Gastronomía venezolana"),
      tema("ramen-y-the-rameniers", "Ramen y The Rameniers"),
      { label: "La Ruta del Ramen en Caracas", href: "/blog/ruta-del-ramen-caracas" },
      { label: "El mejor perro caliente de Caracas", href: "/blog/mejor-perro-caliente-caracas" },
      { label: "Historia de la arepa", href: "/blog/historia-de-la-arepa" },
    ],
  },
  {
    slug: "metraje", path: "/metraje", name: "Metraje", h1: "Metraje: lugares y sus historias", kicker: "Formato · lugares",
    description: "Metraje de Vacílate Esto: Jhon lleva a Juan o Juan lleva a Jhon a un lugar fuera del estudio y le cuenta por qué. Lista oficial, fichas de viajes y temas.",
    intro: [
      "En Metraje, Jhon lleva a Juan o Juan lleva a Jhon a un lugar fuera del estudio y le explica por qué lo llevó ahí. Es la excusa para mostrarle a la comunidad lugares insólitos y sus historias.",
      "La lista oficial es corta y está completa abajo. Para seguir de viaje están las fichas de la biblioteca sobre lugares de Venezuela y del mundo, y los recorridos de montaña de Podcast en la Cumbre.",
    ],
    lists: [list("Vacílate Esto Metraje", "Metraje")],
    areas: ["viajes"],
    links: [
      tema("turismo-en-venezuela", "Turismo en Venezuela"),
      tema("caracas-y-sus-lugares", "Caracas y sus lugares"),
      tema("montana-y-aventura", "Montaña y aventura"),
      { label: "Podcast en la Cumbre", href: "/podcast-en-la-cumbre" },
      { label: "Los Nevados, Mérida: historias del pueblo", href: "/blog/los-nevados-merida-historias" },
      { label: "Cómo subir el Roraima", href: "/blog/como-subir-roraima-guia-completa" },
    ],
  },
  {
    slug: "deportes", path: "/deportes", name: "Deportes", h1: "Deportes: Pelotica de Goma, fútbol y cuentos de cancha", kicker: "Formatos · deportes",
    description: "Deportes en Vacílate Esto: el torneo Pelotica de Goma, el archivo de Vacílate El Mundial y fichas con historias de baloncesto, béisbol y fútbol.",
    intro: [
      "El deporte en Vacílate Esto tiene dos casas en el canal. Pelotica de Goma es el torneo, con sus jornadas. Vacílate El Mundial es el archivo de conversaciones y experiencias alrededor del fútbol.",
      "A eso se suman los cuentos de cancha de la biblioteca: los Héroes de Portland, cómo llegó el béisbol a Venezuela o el futbolista que hizo carrera sin jugar. Abajo están las dos listas oficiales y esas fichas.",
    ],
    lists: [list("Pelotica de Goma", "Pelotica de Goma"), list("Vacílate El Mundial", "Vacílate El Mundial")],
    areas: ["deportes"],
    links: [
      { label: "Vacílate El Fútbol: el archivo del Mundial", href: "/vacilate-el-futbol" },
      { label: "Qué es Pelotica de Goma", href: "/blog/que-es-pelotica-de-goma" },
      { label: "Pelotica de Goma: split 4", href: "/blog/pelotica-de-goma-split-4" },
      tema("pelotica-de-goma", "Pelotica de Goma"),
      tema("futbol", "Fútbol"),
      tema("beisbol", "Béisbol"),
      tema("deportes-y-atletas", "Deportes y atletas"),
    ],
  },
  {
    slug: "investigaciones", path: "/investigaciones", name: "Investigaciones", h1: "Investigaciones de Vacílate Esto", kicker: "Datos, método y archivo",
    description: "Investigaciones de Vacílate Esto: el Observatorio del podcast venezolano con sus datos descargables, FALI, la cronología documentada y el archivo de prensa.",
    intro: [
      "Además de contar historias, en Vacílate Esto publicamos trabajos donde se ve el método: de dónde sale cada dato, qué se pudo medir y qué queda como hipótesis.",
      "Esta página los reúne. Cada uno explica sus límites en su propia página, y los que tienen datos permiten descargarlos.",
    ],
    lists: [],
    areas: [],
    links: [
      { label: "Biblioteca de Vacílate Esto", href: "/biblioteca" },
      { label: "Temas del archivo", href: "/temas" },
      { label: "Media Kit", href: "/media-kit" },
    ],
    research: [
      { title: "Observatorio del podcast venezolano · edición 02", href: "/observatorio",
        text: "50 fichas de podcasts vinculados a Venezuela, con método exploratorio declarado, visualización y CSV descargable. Corte: 19 de diciembre de 2026." },
      { title: "Observatorio del podcast venezolano · edición 01", href: "/observatorio/edicion-01",
        text: "La primera edición se conserva íntegra, con su muestra y su lectura editorial, para poder comparar." },
      { title: "FALI: qué le hace la espera tecnológica a una idea", href: "/fali",
        text: "Una exploración con hipótesis abiertas sobre latencia, atención y creatividad cuando se trabaja con inteligencia artificial. También en inglés." },
      { title: "Historia de Vacílate Esto: cronología documentada", href: "/historia",
        text: "La cronología desde 2020, apoyada en las fuentes del archivo de prensa." },
      { title: "Sala de prensa: cobertura en medios", href: "/prensa",
        text: "El archivo de enlaces a notas, entrevistas, programación y emisiones, con el título y el medio tal como figuran en cada fuente." },
      { title: "Biblioteca: cómo se arma una ficha", href: "/biblioteca",
        text: "Cada ficha sale de un video del canal y deja el fragmento literal de la transcripción con su enlace, para que cualquiera pueda comprobarlo." },
    ],
  },
];

export const formatBySlug = (slug: string) => FORMAT_PAGES.find((f) => f.slug === slug);
export const formatUrl = (f: FormatPage) => `${SITE}${f.path}`;
export const formatTitle = (f: FormatPage) => `${f.h1} | Vacílate Esto`;
/** Un video con transcripción en el sitio enlaza a su página; el resto, a YouTube. */
export const videoHref = (v: Pick<FormatVideo, "id">) => (WITH_TRANSCRIPT.has(v.id) ? `/episodios/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`);
export const videoThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** Fecha en hora de Caracas, sin depender del navegador. */
export const videoDate = (iso: string) => {
  const d = new Date(new Date(iso).getTime() - 4 * 3600_000);
  return `${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
};
export const checkedLabel = () => { const [y, m, d] = FORMATS_CHECKED_AT.split("-").map(Number); return `${d} de ${MONTHS[m - 1]} de ${y}`; };
export const cleanTitle = (raw: string) => raw.replace(/\s*[|I]\s*Vac[ií]late\s+Esto(\s+Podcast)?\s*$/i, "").replace(/\s*#\w+/g, "").trim();

/** Fichas con un fragmento literal tomado de un video de las listas del formato. */
export const fichasFromFormat = (f: FormatPage): Ficha[] => {
  const ids = new Set(f.lists.flatMap((l) => l.fichaIds));
  return FICHAS.filter((ficha) => ficha.fragments.some((fr) => ids.has(fr.id)));
};
/** Fichas del mismo tema que no salen de las listas del formato. */
export const fichasByTheme = (f: FormatPage): Ficha[] => {
  const own = new Set(fichasFromFormat(f).map((x) => x.slug));
  return f.areas.flatMap((a) => fichasByArea(a)).filter((x) => !own.has(x.slug));
};
export { fichaPath };

export const formatJsonLd = (f: FormatPage) => {
  const url = formatUrl(f);
  const videos = f.lists.flatMap((l) => l.videos);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": `${url}#pagina`, url, name: f.h1, description: f.description, inLanguage: "es-VE",
        publisher: { "@id": `${SITE}/#organization` },
        ...(f.lists.length ? { sameAs: f.lists.map((l) => l.href) } : {}),
        ...(videos.length ? { mainEntity: { "@id": `${url}#videos` } } : {}),
      },
      ...(videos.length ? [{
        "@type": "ItemList", "@id": `${url}#videos`, name: `Videos recientes de ${f.name}`, numberOfItems: videos.length,
        itemListElement: videos.map((v, i) => ({
          "@type": "ListItem", position: i + 1,
          item: { "@type": "VideoObject", name: cleanTitle(v.title), description: `${cleanTitle(v.title)}. Video de ${f.name} en el canal de Vacílate Esto.`,
            uploadDate: v.date, thumbnailUrl: videoThumb(v.id), embedUrl: `https://www.youtube.com/embed/${v.id}`,
            url: videoHref(v).startsWith("/") ? `${SITE}${videoHref(v)}` : videoHref(v) },
        })),
      }] : []),
      ...(f.research ? [{
        "@type": "ItemList", "@id": `${url}#trabajos`, name: "Investigaciones", numberOfItems: f.research.length,
        itemListElement: f.research.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.title, url: `${SITE}${r.href}` })),
      }] : []),
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: f.name, item: url },
      ] },
    ],
  };
};
