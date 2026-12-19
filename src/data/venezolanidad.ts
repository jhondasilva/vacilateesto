/**
 * Guía editorial /venezolanidad y sus tres cuentos de blog. Sin dependencias: la leen las páginas,
 * el buscador, el HTML inicial del build y las pruebas.
 *
 * Reglas del texto: cada cuento parte de un tramo real de un episodio, resumido con palabras propias
 * (sin citas textuales ni comillas de diálogo), con enlace al episodio y al minuto de YouTube, y cierra
 * con una pregunta. Solo se nombra a quien habla cuando es la invitada del episodio.
 */

export type Inline = string | { t: string; href: string } | { em: string };
export type Block = { h2: string; id: string } | { p: Inline[] };

export interface EditorialSource {
  videoId: string;
  /** Título corto del episodio para el texto visible. */
  title: string;
  /** Fecha de publicación en YouTube, ya escrita. */
  published: string;
  start: number;
  end?: number;
}

export interface Cuento {
  slug: string;
  h1: string;
  seoTitle: string;
  description: string;
  excerpt: string;
  keywords: string;
  tags: string[];
  minutes: number;
  /** Variantes de búsqueda que llevan a este cuento desde el buscador. */
  aliases: string[];
  sources: EditorialSource[];
  blocks: Block[];
  /** Pregunta de cierre para llevar a la sobremesa. */
  question: string;
}

export const VENEZOLANIDAD_PATH = "/venezolanidad";
export const VENEZOLANIDAD_DATE = "2026-12-19";
export const VENEZOLANIDAD_CATEGORY = "Venezolanidad";

export const HOME_INTRO = {
  question: "¿Tú sabes qué es lo que más nos gusta de un buen cuento? Que al día siguiente se lo estás echando a alguien más.",
  body:
    "Somos Juan y Jhon. En Vacílate Esto conversamos sobre Venezuela y el mundo con la curiosidad de quien todavía pregunta ¿y eso por qué? Nos gustan la historia, las anécdotas y esas teorías que uno lleva a la mesa a ver si aguantan la discusión.",
  linkLabel: "¿Qué tiene de venezolano echar un cuento?",
};

/** Posicionamiento de la guía. La edad describe al público al que se le habla, no una medición de audiencia. */
export const POSITIONING =
  "Vacílate Esto es un podcast venezolano de entretenimiento para adultos de más de 25 años que disfrutan una conversación inteligente y divertida. Hablamos de lo que nos hace venezolanos y de lo que pasa en el mundo, desde una sobremesa en Caracas hasta una discusión sobre la familia de Bolívar.";
export const TARGET_MIN_AGE = 25;

export const youtubeAt = (videoId: string, seconds: number) => `https://www.youtube.com/watch?v=${videoId}&t=${Math.floor(seconds)}s`;
export const episodePath = (videoId: string) => `/episodios/${videoId}`;
export const cuentoPath = (slug: string) => `/blog/${slug}`;
export const minuteLabel = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
};
const yt = (videoId: string, seconds: number, label?: string): Inline => ({ t: label ?? `minuto ${minuteLabel(seconds)}`, href: youtubeAt(videoId, seconds) });
const ep = (videoId: string, label: string): Inline => ({ t: label, href: episodePath(videoId) });

const INES = "eXk_Cz_HGiE";
const NAVIDAD = "eM7ROD4m7QI";
const TIKTOK = "wG1J1lFmKw0";
const INSTAGRAM = "wyvHQFLP8D4";
const VALENTINA = "HxelSRHUl6M";

export const CUENTOS: Cuento[] = [
  {
    slug: "independencia-familia-bolivar-maria-antonia",
    h1: "¿Cómo se discutía la Independencia en la familia de Bolívar?",
    seoTitle: "María Antonia Bolívar: la hermana monárquica de Simón Bolívar | Vacílate Esto",
    description: "María Antonia Bolívar quería que siguiera mandando el rey. Lo que contó la historiadora Inés Quintero en El Podcast Eterno, con episodio y minuto.",
    excerpt: "María Antonia Bolívar era monárquica, salió obligada del país y volvió después de Carabobo. Lo contó Inés Quintero en El Podcast Eterno.",
    keywords: "maría antonia bolívar, hermana de simón bolívar, inés quintero, independencia de venezuela, mujeres en la historia de venezuela, el podcast eterno, vacílate esto",
    tags: ["historia de Venezuela", "María Antonia Bolívar", "Inés Quintero", "Independencia"],
    minutes: 2,
    aliases: ["maría antonia bolívar", "hermana de bolívar", "familia de bolívar", "inés quintero", "ines quintero historiadora"],
    sources: [{ videoId: INES, title: "No es cuento, es historia, con Inés Quintero", published: "3 de noviembre de 2022", start: 200, end: 400 }],
    blocks: [
      { p: ["Imagínate tener que explicarle a tu hermano Simón Bolívar que tú querías que siguiera mandando el rey."] },
      { p: [
        "Esa escena es un recurso nuestro para entrar al cuento: nadie anotó una sobremesa así. Lo que sí quedó, según contó la historiadora Inés Quintero en ",
        ep(INES, "su visita a El Podcast Eterno"),
        ", son las cartas que María Antonia Bolívar le escribió a su hermano y que ella leyó en el archivo del Libertador.",
      ] },
      { h2: "Una Bolívar monárquica", id: "monarquica" },
      { p: [
        "María Antonia era hermana de Simón Bolívar y, de acuerdo con Quintero, nunca estuvo de acuerdo con la revolución. Era una mujer blanca, criolla y mantuana en un tiempo en el que se esperaba que las mujeres se quedaran fuera de la política. Ella tomó posición igual y la hizo pública.",
      ] },
      { h2: "Irse obligada", id: "exilio" },
      { p: [
        "Cuando Boves se acercaba a Caracas, cuenta la historiadora, Bolívar le dijo a su hermana que tenía que irse. María Antonia contestó que ella había sido realista y monárquica toda la vida y que se quedaba. Él le respondió con un argumento de hermano: por ser su hermana iba a pasar mucho trabajo. La obligó a salir, y eso, dice Quintero, María Antonia nunca se lo perdonó.",
      ] },
      { p: [
        "Pasó por las islas y terminó en La Habana, molesta además porque la gente iba a pensar que se había ido por republicana.",
      ] },
      { h2: "El regreso después de Carabobo", id: "regreso" },
      { p: [
        "Regresó en 1822, después de la batalla de Carabobo. Según Quintero volvió atravesada: ahora le tocaba convivir con un Estado republicano y con un hermano convertido en el hombre más poderoso de América. Aun así le pidió un poder a Bolívar y fue ella quien administró las haciendas y recuperó el patrimonio de la familia mientras él seguía en campaña.",
      ] },
      { h2: "Por qué casi nadie la conoce", id: "relato" },
      { p: [
        "Quintero da varias razones y aclara que el machismo solo no alcanza para explicarlo. La historia que se escribía iba detrás de reyes, papas, guerras y generales, y a las mujeres les tocaba un pedacito cuando eran excepcionales. María Antonia tampoco era una figura de primera fila. Y una hermana monárquica resultaba muy incómoda para el culto a Bolívar.",
      ] },
      { p: [
        "Todo esto lo cuenta Inés Quintero entre el ",
        yt(INES, 200, "minuto 3:20"),
        " y el 6:40 del episodio, publicado el 3 de noviembre de 2022. Aquí va resumido con palabras nuestras; la versión completa es mejor oírsela a ella.",
      ] },
    ],
    question: "Para la sobremesa: en tu familia, ¿quién pensaba distinto a todos en un momento importante, y cómo se cuenta hoy esa historia?",
  },
  {
    slug: "cuando-empieza-la-navidad-en-tu-casa",
    h1: "¿Cuándo empieza la Navidad en tu casa?",
    seoTitle: "¿Cuándo empieza la Navidad en Venezuela? Calendario y ritual | Vacílate Esto",
    description: "El 24 con hallaca en Venezuela, el 25 por la mañana en Estados Unidos, Reyes en España. Lo que se conversó en Vacílate Esto sobre fecha y ritual.",
    excerpt: "La noche del 24 en Venezuela, la mañana del 25 en Estados Unidos y el roscón de Reyes en España: una cosa es el calendario y otra el ritual de cada casa.",
    keywords: "navidad en venezuela, cuándo empieza la navidad, tradiciones navideñas venezolanas, hallaca, gaitas, patinatas, navidad en el mundo, vacílate esto",
    tags: ["Navidad", "tradiciones venezolanas", "hallaca", "gaitas"],
    minutes: 2,
    aliases: ["navidad", "navidad en venezuela", "cuándo empieza la navidad", "tradiciones navideñas", "navidad en el mundo"],
    sources: [{ videoId: NAVIDAD, title: "¿Cómo se vive la Navidad en el mundo?", published: "19 de diciembre de 2024", start: 300 }],
    blocks: [
      { p: ["Hay gente que te da una fecha. Hay gente que te pone una gaita."] },
      { p: [
        "En ",
        ep(NAVIDAD, "el episodio sobre cómo se vive la Navidad en el mundo"),
        " aparecen las dos respuestas, y vale la pena separarlas.",
      ] },
      { h2: "El calendario", id: "calendario" },
      { p: [
        "Desde el ",
        yt(NAVIDAD, 300, "minuto 5:00"),
        " la conversación plantea que la Navidad celebra un hecho, el nacimiento de Jesús, y que la fecha fue un acuerdo para conmemorarlo. De ahí pasan al 31, que cierra un año que tampoco es el mismo para todo el mundo. Uno de los dos cuenta que, negociando con proveedores en China, le escribían el 24 y el 25 de diciembre como cualquier día de trabajo, y que la pausa de ellos llegó ya entrado el año, con su propia celebración.",
      ] },
      { p: [
        "También mencionan que la tradición judía tiene otras fechas, como Janucá, y que hay países donde los juguetes llegan el Día de Reyes.",
      ] },
      { h2: "El ritual", id: "ritual" },
      { p: [
        "En Venezuela, dicen, el momento es la noche del 24: cena en familia, hallaca, pernil y regalos a las doce. El 25 queda para el recalentado. Recuerdan una idea que atribuyen a un cocinero venezolano: esa noche, con mucha o con poca plata, en casi todas las casas hay una hallaca.",
      ] },
      { p: [
        "Uno de ellos cuenta que en 1997 vivió en Estados Unidos y que allá la cena del 24 era sencilla, a las diez todo el mundo dormía y la reunión grande era el 25 por la mañana. En Portugal, comentan, el día de Natal también es el 25. De España cuentan que el menú del 24 cambia de casa en casa, mientras que el roscón de Reyes está en todas partes, como aquí la hallaca.",
      ] },
      { h2: "¿Y la gaita?", id: "gaita" },
      { p: [
        "Más adelante, hacia el ",
        yt(NAVIDAD, 2750, "minuto 45:50"),
        ", la conversación se va a las patinatas con la calle cerrada, a la tarima con gaitas y villancicos y a las gaitas escolares. Para eso el episodio da recuerdos y ninguna fecha.",
      ] },
      { p: [
        "Por eso la pregunta aguanta dos respuestas a la vez. El calendario dice cuándo es Navidad y cada casa dice cuándo empieza. El episodio se publicó el 19 de diciembre de 2024 y aquí va resumido con palabras nuestras.",
      ] },
    ],
    question: "Para la sobremesa: ¿qué tiene que pasar en tu casa para que alguien diga que ya es Navidad?",
  },
  {
    slug: "la-pandemia-nos-volvio-tiktokeros",
    h1: "¿La pandemia nos volvió tiktokeros?",
    seoTitle: "¿La pandemia nos volvió tiktokeros? Una teoría de 2020, revisada | Vacílate Esto",
    description: "Una teoría de sobremesa de 2020 sobre TikTok y el encierro, las otras explicaciones del mismo episodio y lo que se conversó en 2025 sobre Instagram.",
    excerpt: "En 2020 salió una teoría sobre TikTok y el encierro. El mismo episodio daba otras explicaciones, y en 2025 la conversación siguió con Instagram.",
    keywords: "tiktok y pandemia, por qué creció tiktok, teoría tate quieto, redes sociales en venezuela, instagram y tiktok, chácharas efímeras, vacílate esto",
    tags: ["redes sociales", "TikTok", "Instagram", "pandemia"],
    minutes: 2,
    aliases: ["tiktok pandemia", "tiktokeros", "tate quieto", "tiktok y la pandemia", "instagram y tiktok"],
    sources: [
      { videoId: TIKTOK, title: "Chácharas Efímeras, episodio 44: cómo TikTok se está adueñando de la atención", published: "7 de diciembre de 2020", start: 450 },
      { videoId: INSTAGRAM, title: "¿Instagram cambió el mundo?", published: "3 de septiembre de 2025", start: 400 },
    ],
    blocks: [
      { p: ["Tengo una teoría. Con esas tres palabras se puede ir media sobremesa."] },
      { p: [
        "Así arranca un tramo de ",
        ep(TIKTOK, "el episodio 44 de Chácharas Efímeras"),
        ", publicado el 7 de diciembre de 2020. Desde el ",
        yt(TIKTOK, 450, "minuto 7:30"),
        " se intenta explicar por qué TikTok había crecido tanto ese año.",
      ] },
      { h2: "La teoría", id: "teoria" },
      { p: [
        "En el episodio la llaman el fenómeno ",
        { em: "tate quieto" },
        ". La idea: así como a un niño se le daba una tablet en el restaurante para que se quedara tranquilo, durante el confinamiento muchos padres les dieron un celular a hijos que antes no tenían uno. Con el aparato en la mano, esos muchachos se fueron a la aplicación donde estaba su generación. Lo ilustran con un caso de casa, una hija que un año antes no tenía teléfono, y lo comparan con la televisión, que también sirvió para tranquilizar muchachos y también preocupó en su momento.",
      ] },
      { h2: "Lo que la teoría sola no explica", id: "alternativas" },
      { p: [
        "El mismo episodio dice que la pandemia es una variable entre muchas y pone otras sobre la mesa. La edad: ubican el grueso de los usuarios entre los más jóvenes, a quienes describen como nativos digitales. El diseño: la aplicación abre con lo que cree que te puede interesar y deja en segundo plano a las cuentas que sigues. Y el aburrimiento adulto: uno de los dos admite que a sus 43 años es fanático, porque lo que publica la gente que sigue en otras redes lo aburre.",
      ] },
      { p: [
        "Cualquiera de esas tres podría explicar el crecimiento sin encierro de por medio. Las cifras que se dan en el episodio son de ese momento y aquí preferimos dejarlas allá.",
      ] },
      { h2: "Oírlo con fecha", id: "contexto" },
      { p: [
        "Se grabó en 2020, hablando en presente de gente que seguía encerrada en su casa. Es una hipótesis de sobremesa, sin un estudio detrás, y conviene oírla así.",
      ] },
      { h2: "Casi cinco años después, Instagram", id: "instagram" },
      { p: [
        "En ",
        ep(INSTAGRAM, "el episodio sobre Instagram"),
        ", publicado el 3 de septiembre de 2025, el asunto vuelve por otro lado. Desde el ",
        yt(INSTAGRAM, 400, "minuto 6:40"),
        " se conversa sobre cómo cambia la disposición de uno según la red: uno de los dos dice que en Instagram recibe mejor que un creador le venda algo que en TikTok. Más adelante comentan que Instagram todavía reparte mucho contenido por conexiones sociales y TikTok por intereses, y aclaran que hablan desde su propio uso.",
      ] },
    ],
    question: "Para la sobremesa: ¿a ti quién te puso TikTok en el teléfono, el encierro, el algoritmo o un sobrino? ¿Y eres la misma persona cuando abres Instagram?",
  },
];

export const cuentoBySlug = (slug: string) => CUENTOS.find((c) => c.slug === slug);

/** Texto de la guía, por secciones. La lista de cuentos se arma con CUENTOS. */
export const GUIDE = {
  h1: "¿Qué tiene de venezolano echar un cuento?",
  seoTitle: "¿Qué tiene de venezolano echar un cuento? | Vacílate Esto",
  description:
    "Guía editorial de Vacílate Esto: tres cuentos sacados de episodios reales, con minuto de YouTube, y cómo armaba sus relatos Valentina Quintero.",
  aliases: ["venezolanidad", "echar un cuento", "echar cuentos", "qué nos hace venezolanos", "sobremesa"],
  audienceNote:
    "Los 25 años describen a quién le hablamos cuando nos sentamos a grabar. De quién está del otro lado no tenemos una medición que publicar aquí.",
  cuento: [
    { p: [
      "En Venezuela un cuento se echa. Se echa en la cola, en el carro, en la cocina mientras alguien amarra hallacas y, sobre todo, en la sobremesa, cuando ya nadie tiene apuro por pararse.",
    ] },
    { p: [
      "¿Tú sabes qué es lo que más nos gusta de un buen cuento? Que al día siguiente se lo estás echando a alguien más. Con esa vara escogimos los tres de esta guía: cada uno trae a alguien que lo cuenta, un detalle que uno no sabía y una pregunta que se queda picando.",
    ] },
  ] as Block[],
  valentina: [
    { p: [
      "Valentina Quintero pasó por ",
      ep(VALENTINA, "El Podcast Eterno"),
      " en un episodio publicado el 15 de septiembre de 2022. Allí contó, en el ",
      yt(VALENTINA, 550, "minuto 9:10"),
      ", que después de hacer un podcast sobre un viaje a La Guajira empezó a escribir distinto los guiones de su canal: piensa en ese podcast para que el relato vaya de un lado a otro, tenga testimonios y deje que una persona le conteste a la otra.",
    ] },
    { p: [
      "Un rato después, en el ",
      yt(VALENTINA, 1000, "minuto 16:40"),
      ", anunció que iba a publicar sus reacciones a Bitácora, su programa de televisión, y que prefirió no ver los capítulos antes para comentarlos con asombro. Contó que el primer capítulo salió en noviembre de 1994, que al verlo aparecieron su papá y su mamá bañándose en unas aguas termales y que eso le dio un guayabo, porque su papá ya murió.",
    ] },
    { p: [
      "También recordó cómo se hacía esa televisión: con calma, con una cámara despacio por el río y un muchacho llanero recitando la copla completa. De ahí nos llevamos dos pistas para echar un cuento: dejar que otros hablen dentro de él y darle su tiempo.",
    ] },
  ] as Block[],
  method: [
    { p: [
      "Cada texto sale de un episodio real y lo resume con palabras nuestras, sin citas textuales. Por eso todos enlazan el episodio y el minuto de YouTube: el que quiera comprobar, comprueba. Las ",
      { t: "transcripciones", href: "/episodios" },
      " que usamos para revisarlos son automáticas y pueden tener errores.",
    ] },
  ] as Block[],
};

export const GUIDE_LINKS: { label: string; href: string }[] = [
  { label: "Cultura e identidad venezolana en el archivo", href: "/temas/cultura-e-identidad-venezolana" },
  { label: "Valentina Quintero en Vacílate Esto", href: "/invitados/valentina-quintero" },
  { label: "Episodios con transcripción", href: "/episodios" },
  { label: "Buscar un cuento en los episodios", href: "/buscador" },
  { label: "Todos los artículos del blog", href: "/blog" },
  { label: "Quiénes son Juan y Jhon", href: "/hosts" },
];

/** Accesos directos del buscador hacia la guía y sus cuentos. */
export const EDITORIAL_SHORTCUTS: { kind: "guía" | "artículo"; label: string; path: string; aliases: string[] }[] = [
  { kind: "guía", label: GUIDE.h1, path: VENEZOLANIDAD_PATH, aliases: GUIDE.aliases },
  ...CUENTOS.map((c) => ({ kind: "artículo" as const, label: c.h1, path: cuentoPath(c.slug), aliases: c.aliases })),
];

const SITE = "https://www.vacilateesto.com";
const PODCAST_ID = `${SITE}/#podcast`;
const clip = (s: EditorialSource, name: string) => ({
  "@type": "Clip", name, startOffset: s.start, ...(s.end ? { endOffset: s.end } : {}), url: youtubeAt(s.videoId, s.start),
  isPartOf: { "@type": "VideoObject", "@id": `${SITE}${episodePath(s.videoId)}#video`, name: s.title, url: `${SITE}${episodePath(s.videoId)}` },
});

/** Serie con el mismo @id que la portada: la edad es el público al que se apunta (audience), no una demografía medida. */
export const podcastSeriesSchema = () => ({
  "@type": "PodcastSeries", "@id": PODCAST_ID, name: "Vacílate Esto", url: `${SITE}/`, description: POSITIONING, inLanguage: "es-VE",
  genre: ["Entertainment", "Culture", "History", "Society"],
  audience: { "@type": "PeopleAudience", suggestedMinAge: TARGET_MIN_AGE },
  countryOfOrigin: { "@type": "Country", name: "Venezuela" },
  creator: [{ "@id": `${SITE}/#jhonsnacks` }, { "@id": `${SITE}/#juansofa` }],
  publisher: { "@id": `${SITE}/#organization` },
});

export const guideJsonLd = () => {
  const url = `${SITE}${VENEZOLANIDAD_PATH}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": `${url}#pagina`, url, name: GUIDE.h1, description: GUIDE.description, inLanguage: "es-VE",
        datePublished: VENEZOLANIDAD_DATE, about: { "@id": PODCAST_ID }, publisher: { "@id": `${SITE}/#organization` },
        mainEntity: {
          "@type": "ItemList", numberOfItems: CUENTOS.length,
          itemListElement: CUENTOS.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.h1, url: `${SITE}${cuentoPath(c.slug)}` })),
        },
        hasPart: [
          clip({ videoId: VALENTINA, title: "Reinventarse a través del tiempo, con Valentina Quintero", published: "", start: 550 }, "Valentina Quintero: cómo escribe sus guiones"),
          clip({ videoId: VALENTINA, title: "Reinventarse a través del tiempo, con Valentina Quintero", published: "", start: 1000 }, "Valentina Quintero: volver a ver Bitácora"),
        ],
      },
      podcastSeriesSchema(),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Venezolanidad", item: url },
        ],
      },
    ],
  };
};

/** Tramos de episodio en los que se basa el cuento, enlazados a la serie. */
export const cuentoJsonLd = (c: Cuento) => ({
  "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE}${cuentoPath(c.slug)}#fuentes`, url: `${SITE}${cuentoPath(c.slug)}`,
  name: c.h1, inLanguage: "es-VE", isPartOf: { "@id": `${SITE}${VENEZOLANIDAD_PATH}#pagina` }, about: { "@id": PODCAST_ID },
  hasPart: c.sources.map((s) => clip(s, c.h1)),
});

const inlineText = (i: Inline) => (typeof i === "string" ? i : "em" in i ? i.em : i.t);
export const blockText = (b: Block) => ("h2" in b ? b.h2 : b.p.map(inlineText).join(""));
/** Palabras del cuerpo visible del cuento: párrafos y pregunta de cierre, sin subtítulos. */
export const cuentoWordCount = (c: Cuento) =>
  [...c.blocks.filter((b) => "p" in b).map(blockText), c.question].join(" ").split(/\s+/).filter(Boolean).length;
