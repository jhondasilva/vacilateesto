// Podcast en la Cumbre: trilogía concluida. Datos sin dependencias que comparten la página,
// la portada, el HTML inicial y las pruebas. Títulos, fechas, duraciones y capítulos salen de
// yt_videos (canal oficial); los enlaces de aliados se comprobaron uno a uno el 21/12/2026.

export const CUMBRE_PATH = "/podcast-en-la-cumbre";
export const CUMBRE_URL = `https://www.vacilateesto.com${CUMBRE_PATH}`;
export const CUMBRE_UPDATED = "2026-12-21";
export const CUMBRE_PLAYLIST = "https://www.youtube.com/playlist?list=PL3uNMsYzAo1jMSwesgCCuGVUbFBgcb8wA";
export const CUMBRE_SEO_TITLE = "Podcast en la Cumbre: lo logramos | Vacílate Esto";
export const CUMBRE_DESCRIPTION =
  "Naiguatá, Roraima y Pico Bolívar: la trilogía está completa. Mira el episodio final, con bienvenida en la cima y conversación en el Campamento Albornoz.";

export type CumbreEpisode = {
  number: 1 | 2 | 3;
  videoId: string;
  /** Título publicado en YouTube, sin emojis ni la coletilla del canal. */
  title: string;
  mountain: string;
  altitude: string;
  /** Publicación en YouTube (UTC, tal como la guarda yt_videos). */
  publishedAt: string;
  /** Fecha de estreno en hora de Caracas, para mostrar. */
  premiere: string;
  durationSeconds: number;
  summary: string;
};

export const CUMBRE_EPISODES: CumbreEpisode[] = [
  {
    number: 1, videoId: "NdrcKpsD0UU", title: "Podcast en la Cumbre: Naiguatá", mountain: "Pico Naiguatá", altitude: "2.765 m",
    publishedAt: "2025-08-21T00:24:03+00:00", premiere: "20 de agosto de 2025", durationSeconds: 4150,
    summary: "El techo de Caracas. La primera expedición, con micrófonos, cámaras y neblina.",
  },
  {
    number: 2, videoId: "NZWSKJvOdXg", title: "Roraima: 2.000 millones de años de ancestralidad", mountain: "Monte Roraima", altitude: "2.810 m",
    publishedAt: "2025-11-24T03:00:23+00:00", premiere: "23 de noviembre de 2025", durationSeconds: 3689,
    summary: "El tepuy del Macizo Guayanés. El episodio editado incluye una introducción desde Santa Elena.",
  },
  {
    number: 3, videoId: "tQYFVCCwl0w", title: "La hazaña imposible de subir a Bolívar al Pico Bolívar", mountain: "Pico Bolívar", altitude: "aprox. 4.978 m",
    publishedAt: "2026-12-21T02:00:09+00:00", premiere: "20 de diciembre de 2026", durationSeconds: 3499,
    summary: "El cierre de la trilogía: bienvenida en la cima el 21 de noviembre de 2026 y conversación en el Campamento Albornoz.",
  },
];

export const CUMBRE_FINAL = CUMBRE_EPISODES[2];
/** Segundo desde el que se recomienda ver el episodio final. */
export const CUMBRE_FINAL_START = 200;
/** Enlace exacto del llamado a ver el episodio final. */
export const CUMBRE_FINAL_CTA = "https://www.youtube.com/watch?v=tQYFVCCwl0w&t=200s";
export const CUMBRE_FINAL_FROM_START = "https://www.youtube.com/watch?v=tQYFVCCwl0w";
export const CUMBRE_FINAL_EMBED = `https://www.youtube.com/embed/tQYFVCCwl0w?start=${CUMBRE_FINAL_START}`;

export const cumbreWatchUrl = (videoId: string, seconds = 0) =>
  `https://www.youtube.com/watch?v=${videoId}${seconds > 0 ? `&t=${seconds}s` : ""}`;
export const cumbreClock = (seconds: number) => {
  const m = Math.floor(seconds / 60), s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};
export const cumbreDurationLabel = (seconds: number) => {
  const h = Math.floor(seconds / 3600), m = Math.round((seconds % 3600) / 60);
  return h ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min`;
};
const isoDuration = (seconds: number) => {
  const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60), s = seconds % 60;
  return `PT${h ? `${h}H` : ""}${m}M${s}S`;
};

/** Capítulos del episodio final, tal como están en la descripción del video en yt_videos. */
export const CUMBRE_FINAL_CHAPTERS: { start: number; title: string }[] = [
  { start: 0, title: "Introducción" },
  { start: 178, title: "Gastronomía merideña y referentes: Sumito Estévez, Armando Scannone y Carlos García" },
  { start: 618, title: "La tierra merideña y los productores de papa" },
  { start: 926, title: "Cultura e identidad: Mucuchíes, Epifanía Gil y la Capilla de Piedra" },
  { start: 1149, title: "Bolívar en Mérida: el título de Libertador" },
  { start: 1328, title: "La emoción de llegar al busto y la cronología de ascenso al Pico Bolívar" },
  { start: 2018, title: "Ramón J. Velásquez y el legado científico" },
  { start: 2269, title: "Ermanno Pietrosemoli" },
  { start: 2534, title: "Richard Páez y Johan Santana" },
  { start: 2647, title: "El teleférico, Pico Espejo y el impacto de la Universidad de Los Andes (ULA)" },
  { start: 3012, title: "Manifiesto Podcast en la Cumbre" },
];

/** Relato de cierre, en voz de Juan y Jhon. Solo hechos ya publicados por ellos. */
export const CUMBRE_CLOSING = {
  eyebrow: "Naiguatá · Roraima · Pico Bolívar",
  title: "Lo logramos",
  paragraphs: [
    "Naiguatá, Roraima y Pico Bolívar. Tres montañas, tres episodios y una trilogía que empezó en agosto de 2025 y termina aquí. Podcast en la Cumbre queda completo.",
    "El 21 de noviembre de 2026 llegamos a la cima del Pico Bolívar y grabamos allí una bienvenida de menos de dos minutos. La conversación la tuvimos en el Campamento Albornoz, con el frío de los Andes, el cansancio de la ruta y momentos en los que no pudimos contener las lágrimas.",
    "En ese episodio contamos cómo subieron el busto de Simón Bolívar hasta el punto más alto de Venezuela, y hablamos de la comida, la tierra y la gente de Mérida.",
    "Nada de esto lo hicimos solos. Gracias a quienes caminaron con nosotros, a quienes nos esperaron abajo y a quienes vieron los tres episodios.",
  ],
  signature: "Juan y Jhon",
};

export type CumbreAlly = { name: string; /** Sitio oficial comprobado, o null si no se pudo comprobar. */ url: string | null };

/** Aliados del Pico Bolívar, en el orden de la descripción del episodio final. */
export const CUMBRE_ALLIES: CumbreAlly[] = [
  { name: "Ford", url: "https://www.ford.com.ve/" },
  { name: "Banco de Venezuela", url: "https://www.bancodevenezuela.com/" },
  { name: "Harina P.A.N.", url: "https://ve.allofpan.com/" },
  { name: "Ronco", url: null },
  { name: "Club Social", url: "https://clubsocialvenezuela.com/" },
  { name: "Plan B", url: null },
  { name: "Planeta Sport", url: "https://planetasports.com.ve/" },
  { name: "Planeta Respiratorio", url: null },
  { name: "Quimicolor", url: "https://quimicolor.com.ve/" },
  { name: "Speed Stick", url: "https://www.speedstick.com/es-ve" },
  { name: "Diablitos Underwood", url: "https://diablitos.com/" },
  { name: "Empire Keeway", url: "https://www.empirekeeway.com/" },
  { name: "Plumrose", url: "https://www.plumrose.com/" },
  { name: "Protex", url: "https://www.protex-soap.com/es-ve" },
];

export const CUMBRE_INSTITUTION = {
  name: "Inparques",
  fullName: "Instituto Nacional de Parques",
  url: "https://www.inparques.gob.ve/",
  text: "Gracias a Inparques, el Instituto Nacional de Parques, la institución que administra el Parque Nacional Sierra Nevada, donde está el Pico Bolívar.",
};

export const CUMBRE_THANKS = {
  title: "Gracias por subir con nosotros",
  intro:
    "El Pico Bolívar fue el tramo más exigente de los tres, y llegamos porque mucha gente empujó en la misma dirección. Esto es un agradecimiento, de parte de Juan y Jhon.",
  team:
    "Al equipo de producción, que cargó cámaras, micrófonos y ánimo en cada tramo. A los guías que nos llevaron desde Los Nevados hasta la cima y de vuelta. A la gente de Mérida y de Los Nevados, que nos recibió en el camino.",
  allies: "A las marcas aliadas que creyeron en la ruta al Pico Bolívar:",
  audience: "Y a quienes vieron Naiguatá, Roraima y Bolívar: gracias por acompañarnos hasta el final.",
};

const ORG = { "@id": "https://www.vacilateesto.com/#organization" };
const SERIES = { "@id": `${CUMBRE_URL}#podcast` };
const episodeName = (e: CumbreEpisode) => `${e.title} | Podcast en la Cumbre`;
const thumb = (id: string) => `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;

/** VideoObject de cada episodio; el final lleva sus capítulos como Clip. */
export const cumbreVideoObjects = () =>
  CUMBRE_EPISODES.map((e) => ({
    "@type": "VideoObject",
    "@id": `${CUMBRE_URL}#video-${e.videoId}`,
    name: episodeName(e),
    description: `Episodio ${e.number} de Podcast en la Cumbre (${e.mountain}, ${e.altitude}). ${e.summary}`,
    thumbnailUrl: thumb(e.videoId),
    uploadDate: e.publishedAt,
    duration: isoDuration(e.durationSeconds),
    contentUrl: cumbreWatchUrl(e.videoId),
    embedUrl: `https://www.youtube.com/embed/${e.videoId}`,
    inLanguage: "es-VE",
    publisher: ORG,
    ...(e.number === 3
      ? {
          hasPart: CUMBRE_FINAL_CHAPTERS.map((c, i) => ({
            "@type": "Clip",
            name: c.title,
            startOffset: c.start,
            endOffset: CUMBRE_FINAL_CHAPTERS[i + 1]?.start ?? e.durationSeconds,
            url: cumbreWatchUrl(e.videoId, c.start),
          })),
        }
      : {}),
  }));

/** Temporada única, ya completa, con sus tres episodios. */
export const cumbreSeason = () => ({
  "@type": "PodcastSeason",
  seasonNumber: 1,
  numberOfEpisodes: CUMBRE_EPISODES.length,
  startDate: "2025-08-20",
  endDate: "2026-12-20",
  episode: CUMBRE_EPISODES.map((e) => ({
    "@type": "PodcastEpisode",
    name: episodeName(e),
    episodeNumber: e.number,
    description: `${e.mountain} (${e.altitude}). ${e.summary}`,
    inLanguage: "es-VE",
    duration: isoDuration(e.durationSeconds),
    datePublished: e.publishedAt,
    url: cumbreWatchUrl(e.videoId),
    associatedMedia: { "@id": `${CUMBRE_URL}#video-${e.videoId}` },
    partOfSeries: SERIES,
  })),
});

/** JSON-LD del HTML inicial; la página añade identidades y preguntas frecuentes. */
export const cumbreJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "PodcastSeries", ...SERIES, name: "Podcast en la Cumbre", url: CUMBRE_URL, inLanguage: "es-VE",
      description: CUMBRE_DESCRIPTION, publisher: ORG, dateModified: CUMBRE_UPDATED, season: cumbreSeason(),
    },
    ...cumbreVideoObjects(),
  ],
});
