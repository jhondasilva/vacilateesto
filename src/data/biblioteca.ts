/**
 * Biblioteca de Vacílate Esto. Reúne las fichas individuales (src/data/fichas.ts) y la colección
 * «Biblioteca digital de la venezolanidad»: nueve temas con introducción propia, artículos
 * relacionados y fragmentos literales de transcripciones públicas (episodio o short,
 * segundo y enlace reproducible). Los fragmentos los genera scripts/seo/build-biblioteca.mjs;
 * este archivo no se edita para cambiarlos. Módulo sin dependencias de React.
 */
import index from "./bibliotecaIndex.json";
import { AREAS, FICHAS, fichaPath } from "./fichas";

export interface Fragment { kind: "episodio" | "short"; id: string; title: string; date: string; t: number; x: string }
export interface ThemeIndex { slug: string; name: string; episodeCount: number; shortCount: number; total: number; preview: Fragment[] }
export interface ThemeFile { slug: string; name: string; episodeCount: number; shortCount: number; fragments: Fragment[] }
export interface LibraryLink { label: string; href: string }
export interface LibraryTheme extends ThemeIndex {
  /** Una línea para tarjetas y metadatos. */
  summary: string;
  /** Introducción propia del tema (párrafos). */
  intro: string[];
  articles: LibraryLink[];
  /** Temas afines del archivo (/temas) y otras secciones. */
  related: LibraryLink[];
}

export const BIBLIOTECA_PATH = "/biblioteca";
export const BIBLIOTECA_NAME = "Biblioteca de Vacílate Esto";
/** Colección de nueve temas dentro de la biblioteca. */
export const COLLECTION_NAME = "Biblioteca digital de la venezolanidad";
export const BIBLIOTECA_DESCRIPTION =
  "Lo que Vacílate Esto ha contado sobre Venezuela y el mundo: fichas de historias, gastronomía, viajes, deportes, marketing y cultura pop, y nueve temas con fragmentos reales y el minuto para oírlos.";
/** Título de la portada de la biblioteca, compartido por la página y el HTML inicial. */
export const BIBLIOTECA_TITLE = `${BIBLIOTECA_NAME} | Fichas sobre Venezuela y el mundo`;
export const COLLECTION_DESCRIPTION =
  "Nueve temas con fragmentos reales de las transcripciones de episodios y Shorts: cada uno lleva el título del video, el minuto y el enlace para oírlo.";
export const BIBLIOTECA_NOTE =
  "Los fragmentos son extractos literales de la transcripción automática: pueden tener errores, no indican quién habla y sus tiempos son aproximados.";
export const bibliotecaPath = (slug: string) => `${BIBLIOTECA_PATH}/${slug}`;
export const fragmentUrl = (f: Pick<Fragment, "id" | "t">) => `https://www.youtube.com/watch?v=${f.id}&t=${Math.max(0, Math.floor(f.t))}s`;
export const fragmentClock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
};
export const fragmentDate = (iso: string) => new Date(iso).toLocaleDateString("es-VE", { year: "numeric", month: "long", day: "numeric", timeZone: "America/Caracas" });
/** Búsqueda dentro de un tema: sin tildes ni mayúsculas, todas las palabras deben aparecer. */
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const filterFragments = (list: Fragment[], query: string, kind: "todos" | Fragment["kind"]) => {
  const words = fold(query).split(/\s+/).filter(Boolean);
  return list.filter((f) => (kind === "todos" || f.kind === kind) && (words.length === 0 || words.every((w) => fold(`${f.title} ${f.x}`).includes(w))));
};

const blog = (slug: string, label: string): LibraryLink => ({ label, href: `/blog/${slug}` });
const tema = (slug: string, label: string): LibraryLink => ({ label: `Tema: ${label}`, href: `/temas/${slug}` });

const EDITORIAL: Record<string, Omit<LibraryTheme, keyof ThemeIndex>> = {
  "historia-de-venezuela": {
    summary: "Bolívar y su familia, Páez, Guzmán Blanco y los cuentos que no entraron en el libro de bachillerato.",
    intro: [
      "La historia de Venezuela se suele contar como una lista de fechas y próceres. En la mesa de Vacílate Esto aparece de otra forma: como un cuento con familia, desacuerdos y detalles que no caben en una efeméride.",
      "Aquí están los tramos donde se habla de la Independencia, de Simón Bolívar y su hermana María Antonia, de Páez y los llanos, del Panteón y de los personajes que quedaron fuera del relato oficial. Cada fragmento lleva al minuto exacto para oírlo completo y en contexto.",
    ],
    articles: [
      blog("independencia-familia-bolivar-maria-antonia", "¿Cómo se discutía la Independencia en la familia de Bolívar?"),
      blog("que-es-la-llaneridad", "Qué es la llaneridad"),
      blog("historia-de-la-arepa", "Historia de la arepa"),
    ],
    related: [{ label: "Guía: ¿Qué tiene de venezolano echar un cuento?", href: "/venezolanidad" }, tema("cultura-e-identidad-venezolana", "Cultura e identidad venezolana"), { label: "Historia de Vacílate Esto", href: "/historia" }],
  },
  "identidad-y-cultura": {
    summary: "Tradiciones, llaneridad, joropo, maneras de hablar y de celebrar: lo que nos hace venezolanos.",
    intro: [
      "¿Qué nos hace venezolanos? La pregunta vuelve una y otra vez en las conversaciones: en el llano, en la mesa de Navidad, en un desayuno con arepa y en la manera de echar un cuento.",
      "Este tema reúne los tramos donde se conversa sobre tradiciones, folclor, llaneridad, música y costumbres. No pretende definir la identidad de nadie: junta lo que se ha dicho en los episodios para que cada quien lo discuta en su sobremesa.",
    ],
    articles: [
      blog("que-es-la-llaneridad", "Qué es la llaneridad"),
      blog("cuando-empieza-la-navidad-en-tu-casa", "¿Cuándo empieza la Navidad en tu casa?"),
      blog("tio-simon-frases-tributo", "Tío Simón Díaz: frases y tributo"),
    ],
    related: [{ label: "Guía: ¿Qué tiene de venezolano echar un cuento?", href: "/venezolanidad" }, tema("cultura-e-identidad-venezolana", "Cultura e identidad venezolana"), tema("musica", "Música"), tema("turismo-en-venezuela", "Turismo en Venezuela")],
  },
  personajes: {
    summary: "Simón Díaz, Teresa Carreño y otras figuras venezolanas que aparecen en las conversaciones.",
    intro: [
      "Hay nombres que salen solos cuando se habla de Venezuela. Simón Díaz y Teresa Carreño son de los que más aparecen en el archivo, junto a músicos, deportistas y figuras de la cultura.",
      "Estos tramos no son biografías: son los momentos en que alguien en la mesa cuenta una anécdota, recuerda una obra o explica por qué ese personaje sigue importando. Para conocer a quienes han pasado por los episodios, está también el directorio de invitados.",
    ],
    articles: [
      blog("tio-simon-frases-tributo", "Tío Simón Díaz: frases y tributo"),
      blog("independencia-familia-bolivar-maria-antonia", "¿Cómo se discutía la Independencia en la familia de Bolívar?"),
    ],
    related: [{ label: "Invitados de los episodios", href: "/invitados" }, tema("musica", "Música"), tema("deportes-y-atletas", "Deportes y atletas")],
  },
  gastronomia: {
    summary: "La arepa, el perro caliente, la hallaca, el ramen en Caracas y las discusiones que arma la comida.",
    intro: [
      "En Venezuela la comida es tema serio y la discusión es parte del plato: con qué se rellena la arepa, cuál es el mejor perro caliente de Caracas, si la hallaca se puede cambiar por otra cosa en diciembre.",
      "Aquí están los tramos sobre cocina venezolana, restaurantes, desayunos por región y también la Ruta del Ramen. Sirven para abrir el apetito y para llegar armado a la próxima sobremesa.",
    ],
    articles: [
      blog("historia-de-la-arepa", "Historia de la arepa"),
      blog("mejor-perro-caliente-caracas", "El mejor perro caliente de Caracas"),
      blog("ruta-del-ramen-caracas", "Ruta del ramen en Caracas"),
    ],
    related: [tema("gastronomia-venezolana", "Gastronomía venezolana"), tema("ramen-y-the-rameniers", "Ramen y The Rameniers"), { label: "Rutas del Ramen y del BBQ", href: "/#rutas" }],
  },
  "leyendas-y-mitos": {
    summary: "La Sayona, las ánimas de Caracas, la leyenda pemón del Roraima y otros cuentos de miedo.",
    intro: [
      "Las leyendas venezolanas se cuentan de noche y casi siempre empiezan con un “dicen que”. La Sayona, las ánimas de una esquina de Caracas o el árbol de la vida de los pemones en el Roraima viven de boca en boca.",
      "Este es el tema con menos fragmentos de la biblioteca: buena parte de las leyendas están en shorts y solo algunas en episodios largos con transcripción. Mostramos los que hay, tal como quedaron dichos.",
    ],
    articles: [
      blog("leyendas-urbanas-venezuela", "Leyendas urbanas de Venezuela"),
      blog("como-subir-roraima-guia-completa", "Cómo subir el Roraima"),
      blog("que-es-la-llaneridad", "Qué es la llaneridad"),
    ],
    related: [tema("turismo-en-venezuela", "Turismo en Venezuela"), tema("caracas-y-sus-lugares", "Caracas y sus lugares"), { label: "Buscar una leyenda en los episodios", href: "/buscador?q=leyenda" }],
  },
  "nostalgia-y-cultura-popular": {
    summary: "Comiquitas, telenovelas, RCTV y Venevisión, jingles y marcas que se quedaron en la memoria.",
    intro: [
      "La televisión de señal abierta, las comiquitas de la tarde, las telenovelas y los jingles que todavía nos sabemos de memoria: la nostalgia venezolana tiene banda sonora y horario.",
      "Aquí se juntan los tramos donde la conversación viaja a la infancia y a la cultura popular, incluida la Guerra de Comerciales, el torneo en que la audiencia votó por los comerciales venezolanos que más recuerda.",
    ],
    articles: [
      blog("marcas-venezolanas-nostalgicas", "Marcas venezolanas nostálgicas"),
      blog("tio-simon-frases-tributo", "Tío Simón Díaz: frases y tributo"),
    ],
    related: [tema("television-radio-y-medios", "Televisión, radio y medios"), tema("cine-y-series", "Cine y series"), { label: "Guerra de Comerciales", href: "/#guerra-comerciales" }],
  },
  mundo: {
    summary: "Japón, Europa, Estados Unidos, Asia y África: cómo se vive y se piensa en otros lugares.",
    intro: [
      "En Vacílate Esto se conversa tanto de Venezuela como de lo que pasa afuera: cómo se celebra la Navidad en otros países, qué trae un viajero japonés a Caracas, qué pasa con la población de Europa o de África.",
      "Este tema reúne los tramos donde aparecen otros países y culturas. Dejamos fuera a propósito las conversaciones de fútbol entre selecciones, que tienen su propio tema en el archivo.",
    ],
    articles: [
      blog("cuando-empieza-la-navidad-en-tu-casa", "¿Cuándo empieza la Navidad en tu casa?"),
      blog("la-pandemia-nos-volvio-tiktokeros", "¿La pandemia nos volvió tiktokeros?"),
      blog("podcast-mas-largo-historia", "El podcast más largo de la historia"),
    ],
    related: [tema("futbol", "Fútbol"), tema("economia-y-dinero", "Economía y dinero"), tema("turismo-en-venezuela", "Turismo en Venezuela")],
  },
  "ciencia-y-tecnologia": {
    summary: "Inteligencia artificial, robots, el cerebro, el planeta y las teorías que salen en la mesa.",
    intro: [
      "Aquí la curiosidad manda: qué puede hacer una inteligencia artificial, cómo funciona el cerebro frente a una pantalla, qué tan antiguo es el Roraima o qué viene con los robots.",
      "Los tramos de este tema mezclan tecnología de todos los días con preguntas de ciencia. Son conversaciones entre curiosos, no clases: sirven como punto de partida para seguir averiguando.",
    ],
    articles: [
      blog("fali-frustracion-latencia-inutil", "FALI: la frustración por la espera de la inteligencia artificial"),
      blog("la-pandemia-nos-volvio-tiktokeros", "¿La pandemia nos volvió tiktokeros?"),
    ],
    related: [tema("inteligencia-artificial", "Inteligencia artificial"), tema("tecnologia-y-plataformas", "Tecnología y plataformas"), { label: "FALI", href: "/fali" }],
  },
  "publicidad-y-marcas": {
    summary: "El oficio publicitario, Cannes, los jingles y por qué le somos fieles a una marca.",
    intro: [
      "Juan y Jhon vienen de la publicidad y se nota: en el archivo hay años de conversaciones sobre campañas, festivales, agencias, creatividad y la relación de la gente con las marcas.",
      "Este tema reúne esos tramos, desde el análisis de Cannes Lions hasta la pregunta de si a la gente le gusta la publicidad. Las marcas que quieran trabajar con Vacílate Esto encuentran la información comercial en el Media Kit.",
    ],
    articles: [
      blog("marcas-venezolanas-nostalgicas", "Marcas venezolanas nostálgicas"),
      blog("fiap-2026-4-soles-de-bronce", "FIAP 2026: cuatro Soles de Bronce"),
    ],
    related: [tema("publicidad", "Publicidad"), tema("marcas-y-branding", "Marcas y branding"), tema("marketing-y-estrategia", "Marketing y estrategia"), { label: "Media Kit", href: "/media-kit" }],
  },
};

export const LIBRARY_THEMES: LibraryTheme[] = (index as ThemeIndex[]).map((t) => {
  const e = EDITORIAL[t.slug];
  if (!e) throw new Error(`biblioteca: falta el texto editorial de ${t.slug}`);
  return { ...t, ...e };
});
export const libraryThemeBySlug = (slug: string) => LIBRARY_THEMES.find((t) => t.slug === slug);
export const themeTitle = (t: Pick<LibraryTheme, "name">) => `${t.name} | ${COLLECTION_NAME}`;
export const themeDescription = (t: LibraryTheme) =>
  `${t.summary} ${t.total} fragmentos de ${t.episodeCount} episodios${t.shortCount ? ` y ${t.shortCount} shorts` : ""} de Vacílate Esto, con el minuto y el enlace para oírlos.`;

const SITE = "https://www.vacilateesto.com";
const clip = (f: Fragment) => ({
  "@type": "Clip", name: f.title, description: f.x, startOffset: f.t, url: fragmentUrl(f),
  isPartOf: { "@type": "VideoObject", name: f.title, url: f.kind === "episodio" ? `${SITE}/episodios/${f.id}` : `https://www.youtube.com/watch?v=${f.id}`, uploadDate: f.date, thumbnailUrl: `https://i.ytimg.com/vi/${f.id}/hqdefault.jpg`, description: f.title },
});
export const bibliotecaJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage", "@id": `${SITE}${BIBLIOTECA_PATH}#pagina`, url: `${SITE}${BIBLIOTECA_PATH}`, name: BIBLIOTECA_NAME, description: BIBLIOTECA_DESCRIPTION, inLanguage: "es-VE",
      publisher: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Vacílate Esto", url: `${SITE}/` },
      about: AREAS.map((a) => ({ "@type": "Thing", name: a.name })),
      hasPart: { "@type": "Collection", name: COLLECTION_NAME, description: COLLECTION_DESCRIPTION, hasPart: LIBRARY_THEMES.map((t) => ({ "@type": "CollectionPage", name: t.name, url: `${SITE}${bibliotecaPath(t.slug)}` })) },
      mainEntity: { "@type": "ItemList", numberOfItems: FICHAS.length, itemListElement: FICHAS.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.title, url: `${SITE}${fichaPath(f.slug)}` })) },
    },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` }, { "@type": "ListItem", position: 2, name: BIBLIOTECA_NAME, item: `${SITE}${BIBLIOTECA_PATH}` }] },
  ],
});
export const themeJsonLd = (t: LibraryTheme) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage", "@id": `${SITE}${bibliotecaPath(t.slug)}#pagina`, url: `${SITE}${bibliotecaPath(t.slug)}`, name: themeTitle(t), description: themeDescription(t), inLanguage: "es-VE",
      about: { "@type": "Thing", name: t.name }, isPartOf: { "@id": `${SITE}${BIBLIOTECA_PATH}#pagina` },
      mainEntity: { "@type": "ItemList", itemListElement: t.preview.map((f, i) => ({ "@type": "ListItem", position: i + 1, item: clip(f) })) },
    },
    {
      "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: BIBLIOTECA_NAME, item: `${SITE}${BIBLIOTECA_PATH}` },
        { "@type": "ListItem", position: 3, name: t.name, item: `${SITE}${bibliotecaPath(t.slug)}` },
      ],
    },
  ],
});
