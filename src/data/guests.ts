/**
 * Directorio de invitados. Fuente única: los títulos públicos de los episodios.
 * Los títulos se conservan literales; las descripciones solo resumen los temas
 * que el propio título declara. Sin biografías, cargos ni citas.
 * Módulo sin dependencias: también lo usa el generador de HTML estático.
 */
export type GuestKind = "persona" | "agrupacion";

export interface GuestEpisode {
  videoId: string;
  /** Título literal del episodio. */
  title: string;
  /** Tema, según el título. */
  topic: string;
}

export interface Guest {
  slug: string;
  name: string;
  kind: GuestKind;
  /** Descripción editorial de los temas, basada solo en los títulos. */
  summary: string;
  episodes: GuestEpisode[];
}

const T = {
  ia: "¿La IA te da tiempo libre o te genera MÁS ansiedad? con Marjori Haddad",
  poyo: "El riesgo de apostarlo todo con Armando Poyo | Vacílate Esto Podcast",
  simon1: "La libertad de reencontrarse con uno mismo con Ana María Simón",
  simon2: "“Quiero ser siempre turista” ¿Empezar de cero? Con Ana María Simón | Vacílate Esto Podcast",
  manu: "La verdad detrás de las entrevistas del mundial con Manu Gutiérrez l Vacílate Esto Podcast",
  amigos: "\"Ya no podemos cantar eso...\" ¿El fin del doble sentido en la música? con Los Amigos Invisibles",
  bastidas: "¿Se acabó el Jogo Bonito? El futuro de Brasil y los favoritos del Mundial ft María A. Bastidas",
  turinese: "Empezó la fiebre del fútbol Ft. Humberto Turinese",
  roig: "El cine que conocías ya no existe Ft. Jorge Roig",
  cafe: "Un tributo al café con Amanda Dudamel y Daniel Roa | JuanSofa & JhonSnacks | Vacílate Esto Podcast",
  monsalve: "Pasión, Ramen y Skateboarding en Caracas | JuanSofa ft. José Monsalve | Vacílate Esto Podcast",
  inOuts: "Los in and outs del mundo digital: Una conversa entre marketeros con Marjori Haddad | Vacílate Esto",
  decan: "Comida y gastronomía con Ivanova Decán | Vacílate Esto | EP 116",
  diaz: "Los “unicornios” del entretenimiento, con Luis Carlos Díaz I El Podcast Eterno I EP 36",
  periodismo: "El periodismo se transforma con Luis Gonzalo Pérez y María Isabel Párraga I El Podcast Eterno",
  ruiz: "Diversificar las plataformas y la resistencia al cambio, con Vero Ruiz Del Vizo  I El Podcast Eterno",
  matute: "Lo bueno, lo malo y lo aterrador de la inteligencia artificial con Roberto Matute #ElPodcastEterno",
  quintero: "Reinventarse a través del tiempo, con Valentina Quintero  I El Podcast Eterno",
  tiktok: "Tiktok e Instagram como plataformas para crear contenido - con Marjori Haddad I El Podcast Eterno",
  gomes: "Narrativas Audiovisuales, con Nuno Gomes I El Podcast Eterno",
  morales: "Crónica Popular Audiovisual, con Alí Morales I El Podcast Eterno",
  kaufman: "Errores y aciertos en la fotografía gastronómica ft. Samuel Kaufman I Vacílate Esto Podcast | EP 60",
  goncalves: "Dementes Ep 43 I Reinventarse para no perder relevancia, con Alex Goncalves",
  aristimuno: "DeMentes EP 36 I Evolución de la gastronomía ft. Ronald Aristimuño",
};

export const GUESTS: Guest[] = [
  {
    slug: "alex-goncalves", name: "Alex Goncalves", kind: "persona",
    summary: "Una conversación de la serie DeMentes sobre cómo reinventarse para no perder relevancia.",
    episodes: [{ videoId: "HpsNkVfzKTM", title: T.goncalves, topic: "Reinventarse para no perder relevancia" }],
  },
  {
    slug: "ali-morales", name: "Alí Morales", kind: "persona",
    summary: "Una conversación de El Podcast Eterno dedicada a la crónica popular audiovisual.",
    episodes: [{ videoId: "9rtBuM1EGdc", title: T.morales, topic: "Crónica popular audiovisual" }],
  },
  {
    slug: "amanda-dudamel", name: "Amanda Dudamel", kind: "persona",
    summary: "Un episodio planteado como tributo al café, compartido con Daniel Roa.",
    episodes: [{ videoId: "8qHl9eDszC4", title: T.cafe, topic: "Un tributo al café" }],
  },
  {
    slug: "ana-maria-simon", name: "Ana María Simón", kind: "persona",
    summary: "Dos conversaciones sobre cambios personales: la libertad de reencontrarse con uno mismo y la idea de empezar de cero, bajo la frase «Quiero ser siempre turista».",
    episodes: [
      { videoId: "gfxheGj2iNw", title: T.simon1, topic: "La libertad de reencontrarse con uno mismo" },
      { videoId: "ChMjm3cTo64", title: T.simon2, topic: "Empezar de cero y «ser siempre turista»" },
    ],
  },
  {
    slug: "armando-poyo", name: "Armando Poyo", kind: "persona",
    summary: "Una conversación sobre el riesgo de apostarlo todo.",
    episodes: [{ videoId: "CYjtupuV9fc", title: T.poyo, topic: "El riesgo de apostarlo todo" }],
  },
  {
    slug: "daniel-roa", name: "Daniel Roa", kind: "persona",
    summary: "Un episodio planteado como tributo al café, compartido con Amanda Dudamel.",
    episodes: [{ videoId: "8qHl9eDszC4", title: T.cafe, topic: "Un tributo al café" }],
  },
  {
    slug: "humberto-turinese", name: "Humberto Turinese", kind: "persona",
    summary: "Una conversación sobre el arranque de la fiebre del fútbol.",
    episodes: [{ videoId: "oBIvjjgUZfg", title: T.turinese, topic: "La fiebre del fútbol" }],
  },
  {
    slug: "ivanova-decan", name: "Ivanova Decán", kind: "persona",
    summary: "Un episodio dedicado a la comida y la gastronomía.",
    episodes: [{ videoId: "EguaCdTdTCM", title: T.decan, topic: "Comida y gastronomía" }],
  },
  {
    slug: "jorge-roig", name: "Jorge Roig", kind: "persona",
    summary: "Una conversación sobre cómo cambió el cine, bajo el título «El cine que conocías ya no existe».",
    episodes: [{ videoId: "BCbXYHqvxMY", title: T.roig, topic: "Los cambios en el cine" }],
  },
  {
    slug: "jose-monsalve", name: "José Monsalve", kind: "persona",
    summary: "Una conversación con JuanSofa sobre pasión, ramen y skateboarding en Caracas.",
    episodes: [{ videoId: "GRD0sYncOro", title: T.monsalve, topic: "Pasión, ramen y skateboarding en Caracas" }],
  },
  {
    slug: "los-amigos-invisibles", name: "Los Amigos Invisibles", kind: "agrupacion",
    summary: "Una conversación sobre el doble sentido en la música y la pregunta de si llegó a su fin, a partir de la frase «Ya no podemos cantar eso...».",
    episodes: [{ videoId: "vN1KUpb71FQ", title: T.amigos, topic: "El doble sentido en la música" }],
  },
  {
    slug: "luis-carlos-diaz", name: "Luis Carlos Díaz", kind: "persona",
    summary: "Una conversación de El Podcast Eterno sobre los «unicornios» del entretenimiento.",
    episodes: [{ videoId: "IY_teGVnf7c", title: T.diaz, topic: "Los «unicornios» del entretenimiento" }],
  },
  {
    slug: "luis-gonzalo-perez", name: "Luis Gonzalo Pérez", kind: "persona",
    summary: "Una conversación de El Podcast Eterno sobre la transformación del periodismo, compartida con María Isabel Párraga.",
    episodes: [{ videoId: "IxsiWyWEpZY", title: T.periodismo, topic: "La transformación del periodismo" }],
  },
  {
    slug: "manu-gutierrez", name: "Manu Gutiérrez", kind: "persona",
    summary: "Una conversación sobre lo que hay detrás de las entrevistas del Mundial.",
    episodes: [{ videoId: "z-LyNhHb-ak", title: T.manu, topic: "Las entrevistas del Mundial" }],
  },
  {
    slug: "maria-a-bastidas", name: "María A. Bastidas", kind: "persona",
    summary: "Una conversación sobre el «Jogo Bonito», el futuro de Brasil y los favoritos del Mundial.",
    episodes: [{ videoId: "ph9mH6Ubqjo", title: T.bastidas, topic: "Brasil y los favoritos del Mundial" }],
  },
  {
    slug: "maria-isabel-parraga", name: "María Isabel Párraga", kind: "persona",
    summary: "Una conversación de El Podcast Eterno sobre la transformación del periodismo, compartida con Luis Gonzalo Pérez.",
    episodes: [{ videoId: "IxsiWyWEpZY", title: T.periodismo, topic: "La transformación del periodismo" }],
  },
  {
    slug: "marjori-haddad", name: "Marjori Haddad", kind: "persona",
    summary: "Tres conversaciones sobre el mundo digital: si la inteligencia artificial da tiempo libre o genera más ansiedad, los «in and outs» del marketing digital y TikTok e Instagram como plataformas para crear contenido.",
    episodes: [
      { videoId: "4ByKGreu8M0", title: T.ia, topic: "Inteligencia artificial, tiempo libre y ansiedad" },
      { videoId: "t34-55VYU5c", title: T.inOuts, topic: "Los «in and outs» del mundo digital" },
      { videoId: "q2Retc1-3WU", title: T.tiktok, topic: "TikTok e Instagram para crear contenido" },
    ],
  },
  {
    slug: "nuno-gomes", name: "Nuno Gomes", kind: "persona",
    summary: "Una conversación de El Podcast Eterno sobre narrativas audiovisuales.",
    episodes: [{ videoId: "EpF5fyF2hp4", title: T.gomes, topic: "Narrativas audiovisuales" }],
  },
  {
    slug: "roberto-matute", name: "Roberto Matute", kind: "persona",
    summary: "Una conversación de El Podcast Eterno sobre lo bueno, lo malo y lo aterrador de la inteligencia artificial.",
    episodes: [{ videoId: "Ub2b7SxdZ3s", title: T.matute, topic: "Inteligencia artificial" }],
  },
  {
    slug: "ronald-aristimuno", name: "Ronald Aristimuño", kind: "persona",
    summary: "Una conversación de la serie DeMentes sobre la evolución de la gastronomía.",
    episodes: [{ videoId: "zblXFtQqzXA", title: T.aristimuno, topic: "Evolución de la gastronomía" }],
  },
  {
    slug: "samuel-kaufman", name: "Samuel Kaufman", kind: "persona",
    summary: "Una conversación sobre errores y aciertos en la fotografía gastronómica.",
    episodes: [{ videoId: "Se5AC5qR_EY", title: T.kaufman, topic: "Fotografía gastronómica" }],
  },
  {
    slug: "valentina-quintero", name: "Valentina Quintero", kind: "persona",
    summary: "Una conversación de El Podcast Eterno sobre reinventarse a través del tiempo.",
    episodes: [{ videoId: "HxelSRHUl6M", title: T.quintero, topic: "Reinventarse a través del tiempo" }],
  },
  {
    slug: "vero-ruiz-del-vizo", name: "Vero Ruiz Del Vizo", kind: "persona",
    summary: "Una conversación de El Podcast Eterno sobre diversificar las plataformas y la resistencia al cambio.",
    episodes: [{ videoId: "8Hh5qtjjGvc", title: T.ruiz, topic: "Diversificar plataformas y resistencia al cambio" }],
  },
];

export const GUEST_EPISODE_IDS = [...new Set(GUESTS.flatMap((g) => g.episodes.map((e) => e.videoId)))];
export const guestBySlug = (slug: string) => GUESTS.find((g) => g.slug === slug);
export const guestsForEpisode = (videoId: string) => GUESTS.filter((g) => g.episodes.some((e) => e.videoId === videoId));
export const guestPath = (slug: string) => `/invitados/${slug}`;

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Búsqueda local sin tildes sobre nombre, temas y títulos. */
export const matchesGuest = (g: Guest, query: string) => {
  const q = fold(query.trim());
  if (!q) return true;
  return fold([g.name, g.summary, ...g.episodes.flatMap((e) => [e.title, e.topic])].join(" ")).includes(q);
};
