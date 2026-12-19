/**
 * Temas editoriales y pasajes verificables de los episodios.
 * Cada pasaje apunta a un episodio y a un segundo concreto, y resume con
 * paráfrasis lo que se conversa ahí. Sin comillas, sin cifras propias y sin
 * atribuir frases a una persona, salvo cuando `speaker` fue confirmado por el editor.
 * Módulo sin dependencias: también lo usa el generador de HTML estático.
 */
export interface Topic {
  slug: string;
  name: string;
  /** Descripción breve para metadatos y listados. */
  description: string;
  /** Párrafo de entrada de la página. */
  intro: string;
  /** Sinónimos y variantes de búsqueda (el buscador tolera además errores de tipeo). */
  aliases: string[];
}

export interface Passage {
  id: string;
  videoId: string;
  /** Segundo del episodio donde empieza el tramo. */
  start: number;
  question: string;
  /** Paráfrasis contextual de lo conversado en ese tramo. */
  answer: string;
  topics: string[];
  /** Solo cuando el editor confirmó quién habla en ese tramo. */
  speaker?: string;
}

export const TOPICS: Topic[] = [
  {
    slug: "marketing-de-influencia",
    name: "Marketing de influencia",
    description: "Qué se ha conversado en Vacílate Esto sobre marketing de influencia: saturación, recomendaciones honestas, restaurantes y medición de campañas con creadores.",
    intro: "El marketing de influencia aparece en varios episodios desde ángulos distintos: el cansancio de la audiencia frente a la venta constante, el valor de una recomendación honesta y la dificultad de medir lo que logra una campaña con creadores de contenido.",
    aliases: ["marketing de influencia", "marketing de influencers", "marketing de influenciadores", "influencer marketing", "influenciadores", "influencers", "desinfluencia"],
  },
  {
    slug: "gastronomia-venezolana",
    name: "Gastronomía venezolana",
    description: "Pasajes de Vacílate Esto sobre gastronomía venezolana: la arepa fuera del país, el origen de los productos y el lugar de lo local en la cocina.",
    intro: "La comida es uno de los temas recurrentes del archivo. Estos tramos hablan de la arepa que viajó con la migración, de por qué importa saber de dónde viene un producto y de cocinar con identidad propia.",
    aliases: ["gastronomia venezolana", "comida venezolana", "cocina venezolana", "gastronomia", "arepa", "arepas"],
  },
  {
    slug: "inteligencia-artificial",
    name: "Inteligencia artificial",
    description: "Lo conversado en Vacílate Esto sobre inteligencia artificial: empleo, uso de ChatGPT, sesgos en los datos y productividad.",
    intro: "Desde 2023 la inteligencia artificial se discute en el podcast con una mirada práctica: qué cambia en el trabajo, cómo conversar con una herramienta como ChatGPT, de dónde salen sus sesgos y qué pasa con el tiempo que promete ahorrar.",
    aliases: ["inteligencia artificial", "ia", "ai", "chatgpt", "chat gpt"],
  },
  {
    slug: "publicidad",
    name: "Publicidad",
    description: "Pasajes de Vacílate Esto sobre publicidad: si a la gente le gusta, ideas frente a datos, presencia de marca y evaluación de campañas.",
    intro: "La publicidad es el oficio de origen de los conductores y vuelve una y otra vez a la mesa. Estos tramos responden preguntas frecuentes sobre cómo se recibe un anuncio, qué pesa más entre la idea y el dato y cómo se evalúa una campaña.",
    aliases: ["publicidad", "agencia de publicidad", "agencias de publicidad", "anuncios", "creatividad publicitaria", "campanas publicitarias"],
  },
  {
    slug: "turismo-en-venezuela",
    name: "Turismo en Venezuela",
    description: "Pasajes de Vacílate Esto sobre turismo en Venezuela: Paria, el Roraima y la idea de recorrer el propio país.",
    intro: "Varios episodios se grabaron fuera del estudio o conversan sobre viajar por Venezuela. Estos tramos recogen relatos sobre Paria y el Roraima, y sobre conocer el país como visitante local.",
    aliases: ["turismo en venezuela", "turismo", "turismo venezolano", "viajar por venezuela", "viajes por venezuela"],
  },
];

export const PASSAGES: Passage[] = [
  {
    id: "desinfluencia-casos-exitosos", videoId: "-srpCJKbbyE", start: 1150, topics: ["marketing-de-influencia"],
    question: "¿Todo el marketing de influencia genera rechazo?",
    answer: "En el episodio sobre la desinfluencia, después de repasar la presión de compra que generan algunas cuentas, se aclara que también hay casos exitosos: deportistas, locutores de radio, actrices y directores que llegan desde otros medios y crean buen contenido digital. La saturación, se comenta, aparece cuando el seguidor ya no sabe si una recomendación es genuina o responde a una pauta paga.",
  },
  {
    id: "influencia-restaurantes", videoId: "zblXFtQqzXA", start: 1650, topics: ["marketing-de-influencia"],
    question: "¿Sirve el marketing de influencia para un restaurante?",
    answer: "En esta conversación sobre gastronomía se plantea que puede aportar más información y ampliar la audiencia de un restaurante. Al mismo tiempo se critica la práctica habitual de recomendar a cambio de un intercambio. Lo difícil, según se comenta, es equilibrar la recomendación honesta con la difusión del local.",
  },
  {
    id: "medicion-campanas-creadores", videoId: "ZhLG0dTSH8Q", start: 2050, topics: ["marketing-de-influencia", "publicidad"],
    question: "¿Cómo se evalúa una campaña con creadores de contenido?",
    answer: "Al revisar las tendencias para 2024 se cuestiona que el resultado de una campaña se evalúe con capturas de pantalla enviadas por el propio creador. La idea que se defiende es que al marketing de influenciadores le falta tecnología, sobre todo para la evaluación posterior, y también para elegir perfiles y revisar la pieza que se produce para la marca.",
  },
  {
    id: "arepa-que-viajo", videoId: "EguaCdTdTCM", start: 3060, topics: ["gastronomia-venezolana"],
    question: "¿Por qué la arepa venezolana se conoce fuera del país?",
    answer: "En el episodio dedicado a comida y gastronomía se sostiene que la arepa que ha viajado es la rellena, la venezolana, y se vincula su difusión con la migración. Se destaca su versatilidad, porque se come como una comida completa.",
  },
  {
    id: "origen-cacao-cupira", videoId: "WfOubAe3-Jk", start: 855, topics: ["gastronomia-venezolana"],
    question: "¿Importa el origen de un producto al elegirlo?",
    answer: "Al hablar de tendencias y hábitos de consumo se usa el ejemplo del cacao artesanal de Cúpira: conocer de dónde viene un producto, por experiencia propia, hace que se acepte más rápido que una bolsa de supermercado sin procedencia clara.",
  },
  {
    id: "producto-local-cocina", videoId: "mlVzj7OIZtA", start: 4260, topics: ["gastronomia-venezolana"],
    question: "¿Qué lugar tiene el producto local en la cocina?",
    answer: "En el episodio sobre la llaneridad se reflexiona sobre la costumbre de copiar modelos de afuera. Se recuerda que la nueva cocina francesa y la vasca se construyeron con cocineros de cada lugar, producto local y sabores originarios.",
  },
  {
    id: "ia-reemplazo-profesionales", videoId: "6l3mED6qYs8", start: 60, topics: ["inteligencia-artificial"],
    question: "¿La inteligencia artificial va a reemplazar profesionales?",
    answer: "En el balance de 2023 se comenta que el miedo a una sustitución total se siente menos amenazante que al comienzo de ese año. Lo que sí se plantea es que quienes no se relacionen con estas herramientas pueden ser reemplazados por colegas de su misma área que sí las usan.",
  },
  {
    id: "ia-conversar-chatgpt", videoId: "DDjvkeMjvM0", start: 1160, topics: ["inteligencia-artificial"],
    question: "¿Cómo conviene conversar con ChatGPT?",
    answer: "En el episodio sobre errores con ChatGPT se propone asumir, al abrir cada conversación, que la herramienta tiene mucha información pero no conoce tu caso. El papel de quien pregunta es darle contexto, corregirla cuando se equivoca y usarla para validar y ampliar ideas.",
  },
  {
    id: "ia-sesgos-datos", videoId: "MCV34ob6Mnk", start: 2208, topics: ["inteligencia-artificial"],
    question: "¿Por qué se habla de sesgos en la inteligencia artificial?",
    answer: "En este streaming se explica que los sistemas que concluyen a partir de datos heredan los sesgos de esos datos: una misma pregunta puede recibir respuestas distintas según la comunidad a la que se consulte.",
  },
  {
    id: "ia-tiempo-libre", videoId: "4ByKGreu8M0", start: 1184, topics: ["inteligencia-artificial"],
    question: "¿La inteligencia artificial da más tiempo libre?",
    answer: "En esta conversación se cuenta una experiencia contraria a esa promesa: el tiempo ahorrado se llenó con más proyectos, en una espiral de productividad que desembocó en una de las semanas de mayor ansiedad.",
  },
  {
    id: "publicidad-gusta", videoId: "qdQ-MKzCUOY", start: 3660, topics: ["publicidad"],
    question: "¿A la gente le gusta la publicidad?",
    answer: "El episodio cierra con una respuesta afirmativa: gusta cuando divierte y aporta valor. Quienes dicen que no, se comenta, suelen referirse a los formatos que reconocen de forma explícita como anuncios.",
  },
  {
    id: "publicidad-ideas-datos", videoId: "IYqsNrqmdI8", start: 310, topics: ["publicidad"],
    question: "¿Los datos le están quitando terreno a las ideas?",
    answer: "Se compara cómo una agencia presentaba en 1990 una campaña apoyada en un comercial y en la emoción, y cómo en 2020 otra agencia puede presentar una plataforma de publicidad automatizada. La comparación abre la discusión sobre el peso de la creatividad frente a la data.",
  },
  {
    id: "publicidad-valla-estadio", videoId: "aruBRR_YM3E", start: 2260, topics: ["publicidad"],
    question: "¿Qué gana una marca con estar en un estadio?",
    answer: "Al conversar sobre fidelidad a las marcas se cuenta el caso de una valla visible detrás de un gol que se repitió en clips de todo el mundo: la presencia en el estadio terminó multiplicada por un momento que nadie planificó.",
  },
  {
    id: "turismo-paria-posada", videoId: "tuMqkbIP840", start: 3160, topics: ["turismo-en-venezuela"],
    question: "¿Cómo ha cambiado el turismo en Paria?",
    answer: "Desde una posada de Playa Medina con cuarenta años de historia se recoge el relato de quien la atiende sobre las distintas etapas turísticas de la región, incluida una época de los años ochenta con mucho visitante europeo y vuelos directos entre Caracas y Carúpano.",
  },
  {
    id: "turismo-roraima-brasil", videoId: "NZWSKJvOdXg", start: 2160, topics: ["turismo-en-venezuela"],
    question: "¿Cuándo creció el turismo hacia el Roraima?",
    answer: "En el episodio grabado en el Roraima se comenta que una telenovela brasileña de 2014 que mostraba la zona impulsó, a partir de 2015, la llegada de visitantes desde Brasil y transformó el espacio turístico.",
  },
  {
    id: "turismo-propio-pais", videoId: "wW88BotjC2U", start: 403, topics: ["turismo-en-venezuela"],
    question: "¿Se puede hacer turismo en el propio país?",
    answer: "En esta conversación se defiende disfrutar el turismo venezolano como venezolano: ir a Mérida o a Los Roques para conocer más el país, movido por la curiosidad.",
  },
  {
    id: "quintero-guiones", videoId: "HxelSRHUl6M", start: 550, topics: [], speaker: "Valentina Quintero",
    question: "¿Qué cambió en su forma de escribir guiones?",
    answer: "Valentina Quintero cuenta que, después de un podcast sobre un viaje a La Guajira, piensa en esa experiencia cuando escribe los guiones de su canal. La narración deja de ser lineal, va de un lado a otro y suma testimonios en los que una persona habla y otra le contesta. Lo describe como una maestría.",
  },
  {
    id: "quintero-bitacora", videoId: "HxelSRHUl6M", start: 1000, topics: [], speaker: "Valentina Quintero",
    question: "¿Qué sintió al volver a ver Bitácora?",
    answer: "Cuenta que prefirió no revisar antes el material, para comentarlo con asombro. Al aparecer el primer capítulo, emitido en noviembre de 1994, vio a su papá y a su mamá, y habla de la emoción y la nostalgia de ese momento.",
  },
  {
    id: "series-comunidad", videoId: "IY_teGVnf7c", start: 260, topics: [],
    question: "¿Qué necesita hoy una serie para volverse un fenómeno?",
    answer: "En esta conversación se plantea que una gran historia ya no basta, porque compite con todos los contenidos a la vez: hace falta una comunidad. Se menciona Parasite como ejemplo de una historia local que alcanzó ese efecto.",
  },
  {
    id: "crecer-plataforma", videoId: "8Hh5qtjjGvc", start: 2260, topics: [],
    question: "¿Cómo se crece en una plataforma?",
    answer: "Se comenta que no hay atajo: hacen falta mucha práctica, muchos intentos y dedicación diaria, y se cita el consejo que da un streamer conocido a quienes quieren seguir su camino.",
  },
  {
    id: "cobertura-celular", videoId: "IxsiWyWEpZY", start: 360, topics: [],
    question: "¿Cómo cambió la cobertura periodística con el celular?",
    answer: "En el episodio se relata una cobertura de 2019 en la frontera con Colombia hecha únicamente con un celular, al lado de equipos de producción mucho más grandes, como ejemplo de lo rápido que hoy se transmite desde la calle.",
  },
];

export const topicPath = (slug: string) => `/temas/${slug}`;
export const topicBySlug = (slug: string) => TOPICS.find((t) => t.slug === slug);
export const passagesForTopic = (slug: string) => PASSAGES.filter((p) => p.topics.includes(slug));
export const passagesForEpisode = (videoId: string) => PASSAGES.filter((p) => p.videoId === videoId);
export const topicsForEpisode = (videoId: string) => {
  const slugs = new Set(passagesForEpisode(videoId).flatMap((p) => p.topics));
  return TOPICS.filter((t) => slugs.has(t.slug));
};
export const passageYoutubeUrl = (p: Pick<Passage, "videoId" | "start">) =>
  `https://www.youtube.com/watch?v=${p.videoId}&t=${Math.max(0, Math.floor(p.start))}s`;
export const passageTime = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
};
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** "2023-03-16T…" → "16 de marzo de 2023" (fecha de publicación en UTC, sin depender del navegador). */
export const passageDate = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${d} de ${MONTHS[m - 1]} de ${y}`;
};
