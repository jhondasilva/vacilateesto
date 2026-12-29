/**
 * Artículos editoriales del blog (29/12/2026). Sin dependencias de React: los leen la página,
 * el índice del blog, el buscador, el HTML inicial del build, el RSS (copia) y las pruebas.
 *
 * Reglas: cada artículo parte de episodios o Cuentos reales del canal, lleva fragmentos literales de la
 * transcripción automática con enlace al minuto y separa lo que se dijo en el programa de lo que se comprobó
 * en fuentes externas (con enlace, alcance, moneda y fecha de consulta). Nada de costos privados ni de vivencias
 * que no estén en el material.
 */
import { episodePath, youtubeAt, type EditorialSource, type Inline } from "./venezolanidad";

export type ArticleBlock = { h2: string; id: string } | { p: Inline[] } | { ul: Inline[][] };

export interface ArticleFragment {
  kind: "episodio" | "short";
  videoId: string;
  /** Título corto del video para el texto visible. */
  title: string;
  /** Segundo donde empieza el tramo de la transcripción que contiene el texto. */
  start: number;
  /** Texto literal de la transcripción automática. */
  text: string;
}

export interface ExternalSource {
  label: string;
  href: string;
  /** Qué respalda, con alcance, moneda y fecha cuando es un precio. */
  note: string;
}

export interface Articulo {
  slug: string;
  h1: string;
  seoTitle: string;
  description: string;
  excerpt: string;
  keywords: string;
  tags: string[];
  category: string;
  minutes: number;
  aliases: string[];
  blocks: ArticleBlock[];
  fragments: ArticleFragment[];
  sources: EditorialSource[];
  external: ExternalSource[];
  related: { label: string; href: string }[];
  /** Aviso de transparencia, cuando aplica. */
  disclosure?: string;
}

export const ARTICULOS_DATE = "2026-12-29";
export const ARTICULOS_CHECKED = "29 de diciembre de 2026";
export const articuloPath = (slug: string) => `/blog/${slug}`;

const yt = (videoId: string, seconds: number, label: string): Inline => ({ t: label, href: youtubeAt(videoId, seconds) });
const ep = (videoId: string, label: string): Inline => ({ t: label, href: episodePath(videoId) });
const go = (href: string, label: string): Inline => ({ t: label, href });

const NAIGUATA_1 = "NdrcKpsD0UU";
const NAIGUATA_VOCES = "Li-sNt_pn20";
const RORAIMA = "NZWSKJvOdXg";
const NEVADOS = "hOwcm-IWnvc";
const BOLIVAR_FINAL = "tQYFVCCwl0w";
const LLANERIDAD = "mlVzj7OIZtA";
const PUBLICIDAD_FUTURO = "11DlJbjfveo";
const PUBLICIDAD_GUSTA = "qdQ-MKzCUOY";
const MARCAS_RECUERDOS = "O1MNft72Ono";
const ESPECIAL_200 = "NIawAQYiWBI";
const BREWER = "cKOW9kR6Sxg";
const PARIA = "LbBoMlbKS0g";
const RAMEN = {
  ep1: "K6f1fHsqgg8", cachicamero: "I13sLkd2klo", avilaTei: "W12UGqUA4ts", omono: "-S3-JGQl088", taiko: "-wSCD2DDHI8",
  itto: "wnZR3j_kIsY", paria: "uv6XIeeCBsk", noraneko: "3LMk_9LwRwM", ramenBar: "lowmdtJGxYg", ajisen: "khLfazvrvzA",
};

const WIKI = "https://es.wikipedia.org/wiki/";
const OSPREY = "https://ospreyexpeditions.com/viajes-a-venezuela/roraima-venezuela/";
const FURIA = "https://vidabyfuria.com/roraima-paquete/";
const VNATURE = "https://venezuela-nature.com/tour/mount-roraima-tour";
const CUMBRES_TREKK = "https://cumbrestrekk.com/";
const VATEL_NOTA = "https://revistasuroeste.blogspot.com/2016/11/producto-vatel-celebra-la-alegria-en-su.html";
const VATEL_SPOT = "https://www.youtube.com/watch?v=JTY9QQTrOrM";
const HIKE_VE = "https://hike-venezuela.com/en/tour-picobolivar-6d.html";
const GUS_BOLIVAR = "https://viajacongus.com/venezuela/pico-bolivar/";
const REXBY_BOLIVAR = "https://www.rexby.com/doslocosdeviaje/ttd/where-venezuela-touches-the-sky-the-highest-point-of-the-country";
const ELDIARIO_TELEFERICO = "https://eldiario.com/2026/05/09/teleferico-merida/";
const UN_TELEFERICO = "https://ultimasnoticias.com.ve/merida/teleferico-mukumbari-estara-abierto-hasta-el-10-de-enero-antes-de-su-pausa-por-mantenimiento/";

const TRANSCRIPT_NOTE = "Las transcripciones son automáticas y pueden tener errores; por eso cada fragmento lleva su enlace para oírlo.";

export const ARTICULOS: Articulo[] = [
  {
    slug: "rutas-de-senderismo-en-caracas-comparadas",
    h1: "Rutas de senderismo en Caracas, comparadas: de Sabas Nieves al Naiguatá",
    seoTitle: "Rutas de senderismo en Caracas comparadas | Vacílate Esto",
    description: "Sabas Nieves, la Silla, el teleférico, el Camino de los Españoles y el Naiguatá por La Julia: para qué sirve cada ruta y lo que vivimos grabando arriba.",
    excerpt: "Cinco maneras de subir al Waraira Repano puestas una al lado de la otra, con lo que nos tocó a nosotros en la travesía al Naiguatá.",
    keywords: "senderismo en caracas, rutas del ávila, sabas nieves, pico naiguatá, la julia, silla de caracas, waraira repano, camino de los españoles",
    tags: ["senderismo", "Caracas", "Waraira Repano", "Pico Naiguatá"],
    category: "Aventura",
    minutes: 5,
    aliases: ["senderismo en caracas", "rutas de senderismo", "rutas del avila", "sabas nieves", "caminatas en caracas", "subir el naiguata"],
    blocks: [
      { p: ["En Caracas la pregunta del domingo es por dónde subir. La montaña es una sola, pero cada entrada sirve para un plan distinto, y escoger mal la ruta es la manera más fácil de pasar un mal rato."] },
      { p: [
        "Esta comparación junta dos cosas: las entradas y senderos que describe la ",
        go(`${WIKI}Parque_nacional_El_%C3%81vila`, "ficha del parque nacional"),
        " y lo que nos tocó a nosotros cuando subimos a grabar ",
        go("/podcast-en-la-cumbre", "Podcast en la Cumbre"),
        ". Para permisos, tarifas y horarios ya tenemos la ",
        go("/blog/guia-subir-el-avila-caracas", "guía para subir El Ávila"),
        "; aquí la idea es ayudarte a decidir.",
      ] },
      { h2: "Las cinco rutas, una al lado de la otra", id: "comparacion" },
      { ul: [
        ["Sabas Nieves (Altamira). Es la entrada del ejercicio diario: el primer tramo se comparte con decenas de personas entrenando. Sirve para una subida corta entre semana. Si sigues de largo, por ahí se llega a la Silla de Caracas."],
        ["La Silla, Pico Oriental y Pico Occidental. Es el día completo de montaña. Desde la Silla salen rutas separadas a cada pico. Es la misma zona a la que subió Humboldt en 1800."],
        ["La Julia (El Marqués) hacia el Naiguatá. Es travesía con pernocta. Nosotros entramos por aquí para grabar en el Pico Naiguatá, a 2.765 metros."],
        ["Teleférico al sector del hotel Humboldt y Galipán. Es la opción para estar arriba sin caminar la subida, con el pueblo de Galipán cerca."],
        ["Camino de los Españoles, desde Puerta de Caracas. Es la ruta con historia: el viejo camino hacia la costa, por donde también se llega a Galipán."],
      ] },
      { h2: "Lo que nos tocó a nosotros en la travesía", id: "naiguata" },
      { p: [
        "Cuando subimos al Naiguatá entramos por La Julia y el primer día caminamos doce horas hasta el Anfiteatro, donde montamos el campamento base. Lo contamos en ",
        ep(NAIGUATA_VOCES, "Naiguatá: voces desde la cima"),
        ", desde el ",
        yt(NAIGUATA_VOCES, 410, "minuto 6:50"),
        ". Ese tiempo hay que leerlo con cuidado: íbamos cargados con el equipo de grabación, así que no sirve como referencia de una subida normal.",
      ] },
      { p: [
        "Después del podcast en la cima seguimos por la fila hasta Lagunazo, a donde llegamos a la una de la madrugada. Una travesía así se planifica con el paso del más lento del grupo y con las horas de luz que quedan.",
      ] },
      { h2: "Humboldt también pidió permiso", id: "humboldt" },
      { p: [
        "En uno de nuestros Cuentos echamos el de la subida del 2 de enero de 1800: Alejandro de Humboldt llegó hasta la Silla acompañado, entre otros, por Andrés Bello, en una jornada que contamos como de casi diez horas. La ",
        go(`${WIKI}Parque_nacional_El_%C3%81vila`, "ficha del parque"),
        " recoge esa fecha y esa compañía. ",
        yt("YNxqxICpBxU", 0, "Aquí está el Cuento"),
        ".",
      ] },
      { h2: "Cómo escoger", id: "como-escoger" },
      { ul: [
        ["Si tienes una hora y quieres sudar: Sabas Nieves."],
        ["Si quieres un día entero de montaña y ya caminas con regularidad: la Silla y sus picos."],
        ["Si quieres dormir arriba: el Naiguatá por La Julia, con guía y con el registro de guardaparques."],
        ["Si vas con gente que no camina: el teleférico y Galipán."],
        ["Si te mueve la historia: el Camino de los Españoles."],
      ] },
      { p: ["Para cualquiera que pase de la subida corta, lo sensato es ir acompañado, avisar la ruta y averiguar las condiciones con Inparques antes de salir. Nosotros subimos con guías y aun así el segundo día se nos hizo de noche."] },
    ],
    fragments: [
      { kind: "episodio", videoId: NAIGUATA_VOCES, title: "Naiguatá: voces desde la cima", start: 410, text: "nosotros salimos a las 8:30 y durante 12 horas estuvimos subiendo al anfiteatro" },
      { kind: "episodio", videoId: NAIGUATA_VOCES, title: "Naiguatá: voces desde la cima", start: 1010, text: "nosotros empezamos a subir por la Julia. Y nos enteramos en ese viaje por qué se llama la Julie." },
      { kind: "episodio", videoId: NAIGUATA_1, title: "Podcast en la Cumbre: Naiguatá", start: 1010, text: "Que son las primeras personas que logran con éxito subir los 2765 metros de altura." },
    ],
    sources: [
      { videoId: NAIGUATA_VOCES, title: "Naiguatá: voces desde la cima", published: "agosto de 2025", start: 410 },
      { videoId: NAIGUATA_1, title: "Podcast en la Cumbre: Naiguatá", published: "agosto de 2025", start: 1010 },
    ],
    external: [
      { label: "Parque nacional El Ávila (Wikipedia)", href: `${WIKI}Parque_nacional_El_%C3%81vila`, note: "Entradas por Altamira (Sabas Nieves) y El Marqués (La Julia), ruta a la Silla y sus picos, teleférico, Galipán, Camino de los Españoles y la subida de Humboldt del 2 de enero de 1800." },
      { label: "Pico Naiguatá (Wikipedia)", href: `${WIKI}Pico_Naiguat%C3%A1`, note: "Altitud de 2.765 metros sobre el nivel del mar." },
    ],
    related: [
      { label: "Cómo subir El Ávila: rutas, precios y consejos", href: "/blog/guia-subir-el-avila-caracas" },
      { label: "Cómo subir el Pico Naiguatá, el techo de Caracas", href: "/blog/como-subir-pico-naiguata" },
      { label: "Podcast en la Cumbre: la trilogía", href: "/podcast-en-la-cumbre" },
      { label: "Montaña y aventura en el archivo", href: "/temas/montana-y-aventura" },
      { label: "Caracas y sus lugares", href: "/temas/caracas-y-sus-lugares" },
    ],
  },
  {
    slug: "cuanto-cuesta-subir-el-roraima",
    h1: "¿Cuánto cuesta subir el Roraima? Precios de operadores, con fuente y fecha",
    seoTitle: "Cuánto cuesta subir el Roraima: precios con fuente | Vacílate Esto",
    description: "Precios de operadores para el Roraima, con moneda, alcance, extras y fecha de consulta. Dos tarifas en USD y una que requiere confirmar la moneda.",
    excerpt: "Dos operadores publican tarifas en USD por persona y un tercero usa «$» sin aclarar moneda. Comparamos alcance, extras y qué preguntar antes de pagar.",
    keywords: "cuánto cuesta subir el roraima, precio roraima, trekking roraima precio, tour roraima dólares, paraitepuy, santa elena de uairén",
    tags: ["Roraima", "precios", "trekking", "Gran Sabana"],
    category: "Aventura",
    minutes: 5,
    aliases: ["cuanto cuesta subir el roraima", "precio roraima", "costo roraima", "cuanto cuesta el roraima", "tour roraima precio"],
    blocks: [
      { p: ["La respuesta corta: 650 y 850 dólares estadounidenses por persona son dos precios publicados para el trekking de seis días. Una tercera página muestra «$1.100» sin identificar expresamente la moneda. A eso se le suman cosas que casi nunca vienen en el paquete."] },
      { p: [
        "Los precios de Osprey y Venezuela Nature están identificados como dólares estadounidenses por persona. La moneda de Vida by Furia necesita confirmación. Leímos las páginas de cada operador el ",
        ARTICULOS_CHECKED,
        ". Pueden cambiar sin aviso: antes de pagar, confirma con el operador.",
      ] },
      { h2: "Lo que publican los operadores", id: "precios" },
      { ul: [
        [go(OSPREY, "Osprey Expeditions"), ": 650 dólares por 6 días, 750 por 7 días y 850 por 8 días. Sale y termina en Santa Elena de Uairén, con grupos de 4 a 16 personas. Incluye traslados en 4x4, comidas del itinerario y guías."],
        [go(VNATURE, "Venezuela Nature"), ": 850 dólares por 6 días y 5 noches, con grupos de 2 a 10 personas."],
        [go(FURIA, "Vida by Furia"), ": publica «$1.100» por 6 días y 5 noches, con salida desde Santa Elena de Uairén o San Francisco de Yuruaní. La página no identifica expresamente la moneda ni si ese monto es por persona; hay que confirmarlo antes de compararlo."],
      ] },
      { h2: "Lo que se paga aparte", id: "aparte" },
      { ul: [
        ["Entrada al Parque Nacional Canaima, sector Roraima: 10 dólares por persona, en efectivo, según Osprey Expeditions y Venezuela Nature."],
        ["Porteador personal: alrededor de 30 dólares por día, pagados directamente a quien carga, según Osprey Expeditions."],
        ["Saco de dormir y aislante: 15 dólares cada uno si no llevas los tuyos, y 40 dólares adicionales por carpa individual, según Osprey Expeditions."],
        ["Propinas, seguro de viaje y el traslado hasta Santa Elena de Uairén, que debes confirmar por separado. Osprey y Venezuela Nature excluyen el seguro; la página de Vida by Furia no permite leer una lista completa de servicios incluidos."],
      ] },
      { p: ["Los precios no son directamente comparables: tamaño del grupo, equipo incluido y servicios cambian de un operador a otro. Compara las listas de incluye y no incluye antes de fijarte en el número."] },
      { h2: "Nuestra expedición no sirve de referencia", id: "expedicion" },
      { p: [
        "Nosotros subimos el Roraima para grabar un episodio en la cima. Eso significa equipo de producción, un grupo de trabajo y marcas aliadas, así que lo que costó esa expedición no se parece a lo que paga un viajero y no lo publicamos. Lo que sí podemos contar es la ruta: en ",
        ep(RORAIMA, "el episodio grabado arriba"),
        " dijimos que fueron tres días caminando y casi 30 kilómetros para llegar (",
        yt(RORAIMA, 1210, "minuto 20:10"),
        ").",
      ] },
      { p: [
        "También hablamos de los porteadores pemones, muchos de ellos jóvenes de la comunidad, y de que el turismo es parte de su sustento (",
        yt(RORAIMA, 3110, "minuto 51:50"),
        "). Por eso el pago al porteador va directo a sus manos y conviene llevar efectivo en billetes pequeños.",
      ] },
      { h2: "Antes de reservar", id: "antes" },
      { p: [
        "Si lo tuyo es entender la ruta, los días y qué llevar, eso está en la ",
        go("/blog/como-subir-roraima-guia-completa", "guía para subir el Monte Roraima"),
        ". Este artículo se queda en la plata: pide el precio por escrito, pregunta qué pasa si el grupo no se completa y confirma la entrada al parque el mismo día que sales.",
      ] },
    ],
    fragments: [
      { kind: "episodio", videoId: RORAIMA, title: "Roraima: 2.000 millones de años de ancestralidad", start: 1210, text: "Y los tres días que estuvimos caminando, más casi 30 km para llegar aquí" },
      { kind: "episodio", videoId: RORAIMA, title: "Roraima: 2.000 millones de años de ancestralidad", start: 3110, text: "Y es la clave, el turismo es parte de su sustento." },
    ],
    sources: [{ videoId: RORAIMA, title: "Roraima: 2.000 millones de años de ancestralidad (Podcast en la Cumbre)", published: "23 de noviembre de 2025", start: 1210 }],
    external: [
      { label: "Osprey Expeditions: Roraima Venezuela 6 días", href: OSPREY, note: `Precio publicado por el operador: US$ 650, 750 y 850 por persona (6, 7 y 8 días), desde Santa Elena de Uairén. Entrada al parque US$ 10 y porteadores US$ 30 por día, aparte. Consultado el ${ARTICULOS_CHECKED}.` },
      { label: "Venezuela Nature: Mount Roraima Trek", href: VNATURE, note: `Precio publicado por el operador: US$ 850 por persona, 6 días y 5 noches, grupos de 2 a 10. No incluye la entrada al parque (US$ 10), saco de dormir, propinas ni seguro. Consultado el ${ARTICULOS_CHECKED}.` },
      { label: "Vida by Furia: Roraima Experience", href: FURIA, note: `Precio publicado por el operador: «$1.100», 6 días y 5 noches. La moneda y si es por persona no están explícitos en la página; no se usa para calcular un rango en USD. Consultado el ${ARTICULOS_CHECKED}.` },
    ],
    related: [
      { label: "Cómo subir el Monte Roraima: guía completa", href: "/blog/como-subir-roraima-guia-completa" },
      { label: "¿Cuánto cuesta subir el Pico Bolívar?", href: "/blog/cuanto-cuesta-subir-el-pico-bolivar" },
      { label: "Podcast en la Cumbre: la trilogía", href: "/podcast-en-la-cumbre" },
      { label: "Leyendas y mitos en la biblioteca", href: "/biblioteca/leyendas-y-mitos" },
      { label: "Turismo en Venezuela en el archivo", href: "/temas/turismo-en-venezuela" },
    ],
    disclosure: "La expedición de Podcast en la Cumbre al Roraima contó con marcas aliadas. Las tarifas citadas son publicaciones de terceros y no son ofertas de Vacílate Esto.",
  },
  {
    slug: "cuanto-cuesta-subir-el-pico-bolivar",
    h1: "¿Cuánto cuesta subir el Pico Bolívar? Lo que tiene precio publicado y lo que hay que preguntar",
    seoTitle: "Cuánto cuesta subir el Pico Bolívar: tarifas y fuentes | Vacílate Esto",
    description: "Tarifa del teleférico de Mérida, lo que publican los operadores de la cumbre y los rangos de guías de viaje, con moneda, alcance, enlace y fecha de consulta.",
    excerpt: "El teleférico tiene tarifa pública. La expedición a la cumbre se cotiza: los operadores que revisamos no publican precio. Aquí está qué dice cada fuente.",
    keywords: "cuánto cuesta subir el pico bolívar, precio pico bolívar, teleférico de mérida precio, mukumbarí tarifas, expedición pico bolívar, los nevados",
    tags: ["Pico Bolívar", "precios", "Mérida", "teleférico"],
    category: "Aventura",
    minutes: 5,
    aliases: ["cuanto cuesta subir el pico bolivar", "precio pico bolivar", "costo pico bolivar", "teleferico de merida precio", "tarifa mukumbari"],
    blocks: [
      { p: ["Hay dos respuestas, porque hay dos maneras de subir. Ver el pico de cerca desde el teleférico tiene tarifa pública. Llegar al busto de Bolívar es una expedición de alta montaña que se cotiza caso por caso."] },
      { p: ["Todos los montos están en dólares estadounidenses y los revisamos el ", ARTICULOS_CHECKED, ". Cuando la fuente es el propio operador o la autoridad, lo decimos; cuando es una guía de viaje, también."] },
      { h2: "Teleférico: la tarifa pública", id: "teleferico" },
      { ul: [
        ["Entrada general: 20 dólares."],
        ["Niños de 3 a 12 años y tercera edad: 15 dólares."],
        ["Visitantes extranjeros: 40 dólares."],
        ["Modalidad VIP: 70 dólares."],
      ] },
      { p: [
        "Son las tarifas que anunció el Ministerio de Turismo y que publicó ",
        go(ELDIARIO_TELEFERICO, "El Diario el 9 de mayo de 2026"),
        ". El 28 de diciembre de 2026, ",
        go(UN_TELEFERICO, "Últimas Noticias"),
        " repitió los 20 y 15 dólares e informó una pausa de mantenimiento del 11 al 20 de enero de 2027. En 2026 el sistema cerró varias veces por mantenimiento: confirma que esté operando antes de viajar.",
      ] },
      { h2: "La cumbre: los operadores no publican precio", id: "cumbre" },
      { ul: [
        [go(CUMBRES_TREKK, "Cumbres Trekk"), " ofrece la ruta de Los Nevados en 7 días y 6 noches, con un máximo de 6 personas. En el precio su página pide consultar por WhatsApp."],
        [go(HIKE_VE, "Hike Venezuela"), " ofrece un trekking de 6 días y 5 noches por La Travesía. Su página dice «Price on request»."],
      ] },
      { p: ["Es decir: para la cumbre no encontramos un operador que publique su tarifa. Lo que sí hay son rangos en guías de viaje, que sirven para ubicarse y nada más:"] },
      { ul: [
        [go(GUS_BOLIVAR, "Viaja con Gus"), " habla de 400 a 800 dólares por persona para una expedición de 4 a 6 días."],
        [go(REXBY_BOLIVAR, "La guía de Dos Locos de Viaje en Rexby"), " habla de 150 a 200 dólares por persona por día, con equipo de campamento, equipo de escalada y comida."],
      ] },
      { p: ["Ninguna de las dos es una cotización. El precio real depende de los días, del tamaño del grupo, de la experiencia de cada quien y del equipo que haya que alquilar."] },
      { h2: "Lo que nos costó a nosotros no fue plata", id: "expedicion" },
      { p: [
        "Nosotros llegamos al Pico Bolívar el 21 de noviembre de 2026 para cerrar ",
        go("/podcast-en-la-cumbre", "Podcast en la Cumbre"),
        ". Fue una expedición de grabación, con equipo, producción y aliados, y sus costos no los publicamos porque no le sirven a quien planifica un viaje. Cuando en un video nos preguntamos cuánto costó llegar, la respuesta fue otra: meses de preparación y el esfuerzo físico de alcanzar el busto. ",
        yt("9c2pBOmO8ek", 0, "Ese video está aquí"),
        " y el episodio completo se puede ver ",
        yt(BOLIVAR_FINAL, 200, "desde el minuto 3:20"),
        ".",
      ] },
      { p: [
        "En ",
        ep(NEVADOS, "el episodio de Los Nevados"),
        " contamos además cómo se llega al pueblo: por carretera, caminando o conectando desde una estación del teleférico, un tramo que tradicionalmente se hacía a caballo o en mula (",
        yt(NEVADOS, 1051, "minuto 17:31"),
        ").",
      ] },
      { h2: "Qué preguntar al cotizar", id: "cotizar" },
      { ul: [
        ["Cuántos días incluye la aclimatación y qué pasa si el clima obliga a esperar."],
        ["Cuántas personas por guía y qué certificación tiene el guía."],
        ["Qué equipo técnico está incluido y cuál se alquila aparte."],
        ["Si el descenso es por teleférico y quién paga ese boleto."],
      ] },
      { p: ["La cumbre es terreno de alta montaña: se sube con guía certificado y con aclimatación. Un precio muy por debajo de los demás merece más preguntas, no menos."] },
    ],
    fragments: [
      { kind: "episodio", videoId: NEVADOS, title: "Así se vive en Los Nevados", start: 1051, text: "Y también desde la parada del teleférico hay la posibilidad de hacerlo en conexión, que normalmente lo hacías a caballo o en mulas." },
      { kind: "short", videoId: "9c2pBOmO8ek", title: "¿Cuánto costó llegar al Pico Bolívar?", start: 0, text: "fueron, bueno, meses de preparación que que ahorita no vale la pena hablar de lo bueno y lo malo, pero al final se logró." },
    ],
    sources: [{ videoId: NEVADOS, title: "Así se vive en Los Nevados: el pueblo más aislado de Mérida", published: "10 de diciembre de 2026", start: 1051 }],
    external: [
      { label: "El Diario: reinicio de operaciones del Teleférico de Mérida", href: ELDIARIO_TELEFERICO, note: "Tarifas anunciadas por el Ministerio de Turismo: US$ 20 general, US$ 15 niños de 3 a 12 años y tercera edad, US$ 40 extranjeros, US$ 70 VIP. Publicado el 9 de mayo de 2026." },
      { label: "Últimas Noticias: Teleférico Mukumbarí abierto hasta el 10 de enero", href: UN_TELEFERICO, note: "Boleto de US$ 20 para adultos y US$ 15 para niños de 3 a 12 años y adultos mayores; mantenimiento del 11 al 20 de enero de 2027. Publicado el 28 de diciembre de 2026." },
      { label: "Cumbres Trekk: Pico Bolívar, ruta Los Nevados", href: CUMBRES_TREKK, note: `Página del operador: 7 días y 6 noches, máximo 6 personas, precio «Consúltanos». Consultado el ${ARTICULOS_CHECKED}.` },
      { label: "Hike Venezuela: 6 days trek Pico Bolívar", href: HIKE_VE, note: `Página del operador: 6 días y 5 noches, «Price on request». Consultado el ${ARTICULOS_CHECKED}.` },
      { label: "Viaja con Gus: Pico Bolívar", href: GUS_BOLIVAR, note: `Guía de viaje, no operador: US$ 400 a 800 por persona, 4 a 6 días. Consultado el ${ARTICULOS_CHECKED}.` },
      { label: "Dos Locos de Viaje en Rexby: Pico Bolívar", href: REXBY_BOLIVAR, note: `Guía de viaje, no operador: US$ 150 a 200 por persona por día. Consultado el ${ARTICULOS_CHECKED}.` },
    ],
    related: [
      { label: "Podcast en la Cumbre llegó al Pico Bolívar: crónica de la ruta", href: "/blog/podcast-en-la-cumbre-pico-bolivar-cronica" },
      { label: "Los Nevados, Mérida: las historias del pueblo", href: "/blog/los-nevados-merida-historias" },
      { label: "¿Cuánto cuesta subir el Roraima?", href: "/blog/cuanto-cuesta-subir-el-roraima" },
      { label: "Podcast en la Cumbre: la trilogía", href: "/podcast-en-la-cumbre" },
      { label: "Montaña y aventura en el archivo", href: "/temas/montana-y-aventura" },
    ],
    disclosure: "La expedición de Podcast en la Cumbre al Pico Bolívar contó con marcas aliadas. Las tarifas y referencias citadas son de terceros y no son ofertas de Vacílate Esto.",
  },
  {
    slug: "leyendas-venezolanas-mas-aterradoras",
    h1: "Las 15 leyendas venezolanas más aterradoras que hemos contado",
    seoTitle: "Las 15 leyendas venezolanas más aterradoras | Vacílate Esto",
    description: "Quince leyendas de Venezuela contadas en nuestros Cuentos, cada una con su lugar y su video, y aparte lo que sí está documentado de sus personajes reales.",
    excerpt: "Del Silbón a la neblina del páramo: quince leyendas que hemos echado en Cuentos, con su lugar y su video, y lo que sí está documentado.",
    keywords: "leyendas venezolanas, leyendas de terror de venezuela, el silbón, la sayona, espantos venezolanos, leyendas de maracaibo, leyendas de mérida, folclore venezolano",
    tags: ["leyendas", "folclore", "espantos", "Venezuela"],
    category: "Cultura",
    minutes: 7,
    aliases: ["leyendas venezolanas", "leyendas de terror", "espantos venezolanos", "leyendas aterradoras", "el silbon", "la dientona", "jinete sin cabeza de tucupido"],
    blocks: [
      { p: ["Una leyenda da miedo cuando tiene dirección: una esquina, una avenida, un pueblo con nombre. Por eso esta lista va por lugares."] },
      { p: [
        "Todas las hemos echado en ",
        go("/cuentos", "Cuentos"),
        " y aquí van como lo que son: folclore, versiones que pasan de boca en boca. Al final separamos lo que sí está documentado de las personas reales que se cuelan en estos relatos. Si buscas las clásicas explicadas con calma, están en ",
        go("/blog/leyendas-urbanas-venezuela", "10 leyendas urbanas de Venezuela"),
        ".",
      ] },
      { h2: "Las quince, por lugar", id: "lista" },
      { ul: [
        [yt("UjeeJcDX6cU", 0, "1. El Silbón (los llanos)"), ". El llanero condenado a cargar los huesos de su padre. La versión que contamos dice que si el silbido suena cerca está lejos, y que los perros lo sienten primero."],
        [yt("9oaQJhJae_A", 0, "2. La Sayona de Tejerías (Aragua)"), ". Un video viral de unos funcionarios que decían haberla visto. Lo contamos con las dos lecturas: quienes lo creyeron y quienes lo dieron por montaje."],
        [yt("J0hIlvh7TKg", 0, "3. La Dientona (El Tocuyo, Lara)"), ". Una mujer que se deja acercar de noche y enseña una dentadura de tiburón. Según el cuento asusta y no hace nada más."],
        [yt("P-Gixsi74sc", 0, "4. La aparecida de la avenida Atlántico (Puerto Ordaz)"), ". Un fantasma al que le achacan los accidentes de noche en ese tramo. Hay versión de mujer y versión de hombre."],
        [yt("KXrhEPr2wyY", 0, "5. La esquina de Las Ánimas (Caracas)"), ". Voces fúnebres y sombras con túnicas blancas en el siglo XIX. Una explicación dice que eran viudas con velas; el nombre se quedó."],
        [yt("McvXOLefo-M", 0, "6. El carro fantasma (Maracaibo)"), ". Un carro viejo, con aspecto de quemado y sin nadie al volante, que hace cambio de luces y desaparece. Lo ubican por San Jacinto."],
        [yt("-ZQ7YS3ZzHk", 0, "7. La Casa de la Capitulación (Maracaibo)"), ". La casa frente a la plaza Bolívar y el cuento de una mujer a la que, según la leyenda, hicieron desaparecer allí."],
        [yt("bwL0m8bof1A", 0, "8. El bulevar Lamas y la plaza Guaicaipuro (Los Teques)"), ". Un bulevar que, según dicen, se levantó sobre un cementerio, y los gritos del antiguo manicomio."],
        [yt("lhaB5_19gvs", 0, "9. El jinete sin cabeza (Tucupido, Guárico)"), ". Un jinete sin cabeza y sin brazo en la calle Sucre. La leyenda dice que es el espíritu de José Félix Ribas."],
        [yt("NrBZCFBH1Aw", 0, "10. El Salvaje (Amazonas)"), ". Un gigante peludo, mezcla de hombre y mono, que grita en el monte. Es el pie grande criollo."],
        [yt("HmXRJfXtPL8", 0, "11. Los soldados del Campo de Carabobo"), ". Dicen que de noche realistas y patriotas siguen peleando. Al mismo cuento se le suma la bola de fuego de Lope de Aguirre."],
        [yt("YYvzpDJWZ8U", 0, "12. La Chinigua (Margarita)"), ". El alma en pena de una mujer que murió sin casarse y se les aparece a los hombres para enamorarlos."],
        [yt("1E0nAlsquzA", 0, "13. La quinta Luxor (Maracaibo)"), ". Una casa inspirada en un templo egipcio que, según contamos, quedó abandonada después de 1992. Quienes trabajan cerca dicen que adentro pasan cosas."],
        [yt("P8ycVyh13mQ", 0, "14. El reloj de Güigüe (Carabobo)"), ". Un reloj que, según el cuento, se para a la hora en que muere quien lo repara."],
        [yt("D0hNDNMZiyE", 0, "15. La neblina del páramo (Mérida)"), ". En los pueblos del sur y en La Culata dicen que cuando baja la neblina nadie debe quedarse en la calle."],
      ] },
      { h2: "Lo que se dijo en el programa y lo que está documentado", id: "documentado" },
      { p: ["Las quince son relatos. Nosotros los contamos como nos llegaron y no damos fe de ninguna aparición. Lo que sí se puede comprobar es la historia de tres personas reales que aparecen en ellos:"] },
      { ul: [
        [go(`${WIKI}Jos%C3%A9_F%C3%A9lix_Ribas`, "José Félix Ribas"), " fue fusilado en Tucupido el 31 de enero de 1815. La leyenda del jinete se apoya en ese hecho."],
        [go(`${WIKI}Lope_de_Aguirre`, "Lope de Aguirre"), " murió en Barquisimeto el 27 de octubre de 1561. La bola de fuego es folclore posterior."],
        [go(`${WIKI}Telmo_Romero`, "Telmo Romero"), " dirigió el Manicomio Nacional de Los Teques a partir de un contrato de 1884. Los gritos de la plaza son el cuento."],
      ] },
      { p: [
        "En los episodios largos el tema también sale. En ",
        ep(LLANERIDAD, "Llaneridad pura"),
        " un invitado explicó que en el llano la leyenda del Silbón sigue viva (",
        yt(LLANERIDAD, 5010, "minuto 1:23:30"),
        "), y en ",
        ep(NEVADOS, "Los Nevados"),
        " hablamos de las leyendas del páramo que nos contó un guía en La Culata (",
        yt(NEVADOS, 1953, "minuto 32:33"),
        ").",
      ] },
      { h2: "Para seguir asustándose", id: "mas" },
      { p: [
        "Se quedaron por fuera el fantasma del teleférico, la serpiente de siete cabezas del Orinoco, los canaimas y el Comeburro de El Tigrito. Están en la lista de ",
        go("/cuentos", "Cuentos"),
        " y en ",
        go("/biblioteca/leyendas-y-mitos", "Leyendas y mitos"),
        " de la biblioteca.",
      ] },
    ],
    fragments: [
      { kind: "episodio", videoId: LLANERIDAD, title: "Llaneridad pura: el ADN indomable de nuestra tierra", start: 5010, text: "Entonces, todavía esa cosa que también está plasmada en Doña Bárbara, en la leyenda del Silbón. Todo eso sigue más vivo que nunca." },
      { kind: "episodio", videoId: NEVADOS, title: "Así se vive en Los Nevados", start: 1953, text: "Ya que te metiste en el territorio de las leyendas, ayer fuimos al páramo de la culata y nos encontramos un guía que nos decía" },
      { kind: "short", videoId: "J0hIlvh7TKg", title: "La Sayona troll", start: 0, text: "Me creerías si te digo que hay una versión de la sayona que solo existe para fastidiar a la gente." },
    ],
    sources: [
      { videoId: LLANERIDAD, title: "Llaneridad pura: el ADN indomable de nuestra tierra", published: "2 de abril de 2026", start: 5010 },
      { videoId: NEVADOS, title: "Así se vive en Los Nevados: el pueblo más aislado de Mérida", published: "10 de diciembre de 2026", start: 1953 },
    ],
    external: [
      { label: "José Félix Ribas (Wikipedia)", href: `${WIKI}Jos%C3%A9_F%C3%A9lix_Ribas`, note: "Fusilado en la Plaza Mayor de Tucupido el 31 de enero de 1815." },
      { label: "Lope de Aguirre (Wikipedia)", href: `${WIKI}Lope_de_Aguirre`, note: "Murió en Barquisimeto el 27 de octubre de 1561." },
      { label: "Telmo Romero (Wikipedia)", href: `${WIKI}Telmo_Romero`, note: "Contrato de julio de 1884 para dirigir el Manicomio Nacional de Los Teques." },
    ],
    related: [
      { label: "10 leyendas urbanas de Venezuela", href: "/blog/leyendas-urbanas-venezuela" },
      { label: "Leyendas y mitos en la biblioteca", href: "/biblioteca/leyendas-y-mitos" },
      { label: "Cuentos: historias cortas de todo el mundo", href: "/cuentos" },
      { label: "La leyenda del reloj astronómico de Praga", href: "/biblioteca/reloj-astronomico-de-praga" },
      { label: "Cultura e identidad venezolana en el archivo", href: "/temas/cultura-e-identidad-venezolana" },
    ],
  },
  {
    slug: "comerciales-venezolanos-que-marcaron-nuestra-infancia",
    h1: "Comerciales venezolanos que marcaron nuestra infancia (y por qué no se nos olvidan)",
    seoTitle: "Comerciales venezolanos que marcaron nuestra infancia | Vacílate Esto",
    description: "Los comerciales de la Guerra de Comerciales, el campeón, el finalista y lo que aprendimos de ellos: jingle, repetición y tres canales para todo un país.",
    excerpt: "Pusimos a competir 32 comerciales venezolanos y ganó uno de cauchos. Esto fue lo que aprendimos de por qué se quedaron con nosotros.",
    keywords: "comerciales venezolanos, comerciales viejos de venezuela, guerra de comerciales, jingles venezolanos, comercial de plumrose, covencaucho, vatel, publicidad venezolana",
    tags: ["publicidad", "comerciales", "jingles", "Guerra de Comerciales"],
    category: "Marketing",
    minutes: 6,
    aliases: ["comerciales venezolanos", "comerciales viejos", "guerra de comerciales", "jingles venezolanos", "comercial de plumrose", "covencaucho", "vatel"],
    blocks: [
      { p: ["Hay comerciales que uno no ha visto en veinte años y los canta completos. A nosotros nos pasó frente a la cámara, y de ahí salió un torneo."] },
      { h2: "De dónde salió la Guerra de Comerciales", id: "torneo" },
      { p: [
        "Hicimos un video con nuestros comerciales favoritos y la gente empezó a reclamar los que faltaban. Entonces armamos una llave como la de un Mundial con 32 comerciales, muchos propuestos por la comunidad, y los pusimos a competir de dos en dos. ",
        yt("9L-gsOInGDE", 0, "Así arrancó"),
        ". Según el Reporte Guerra de Comerciales 2025, el torneo sumó 40.773 votos. El campeón fue Covencaucho y el finalista, Plumrose. El resumen está en ",
        go("/#guerra-comerciales", "la portada"),
        ".",
      ] },
      { h2: "Los que compitieron", id: "comerciales" },
      { ul: [
        ["Covencaucho, con el jingle del camionero."],
        ["Plumrose, con la niña que pide un jamón y le responden que los vendieron todos. En el programa lo fechamos en 1986."],
        ["Harina P.A.N., el de la marca de nacimiento de los venezolanos."],
        ["Telcel, con la lista de ciudades con cobertura que remata en la Colonia Tovar."],
        ["Diablitos, con el «no seas pichirre», contra Belmont y su descarga."],
        ["Polar Pilsen, con Pedroso y el sancocho."],
        ["Toddy, el de la abuela y el nieto, que además carga con su propia leyenda."],
        ["Fama de América, por el aroma; La Estancia y su jingle; Tío Rico; Parmalat; Hit de parchita; el champú Drene; Raquety y el jabón Moncler, el que dura y dura."],
      ] },
      { h2: "Vatel y el sabor de la casa", id: "vatel" },
      { p: [
        "Hay un sabor que no sale de ningún comercial: el de la casa. Antes de que la mesa se llenara, alguien robaba una tajada y se la comía de pie, lejos de quien la había frito. Lo contamos como recuerdo nuestro, no como una escena que hayamos filmado ni como algo que se haya dicho en el programa.",
      ] },
      { p: [
        "Ese oficio de freír tiene una marca detrás. Una nota de ",
        go(VATEL_NOTA, "Revista Suroeste, 16 de noviembre de 2016"),
        ", presentaba la campaña de Vatel de ese año bajo el lema «Vatel sabe a alegría»: la alegría de cocinar y de compartir, con las recetas y la mesa como protagonistas. La misma nota enlazaba el comercial en ",
        go(VATEL_SPOT, "YouTube"),
        "; al revisar este artículo, ese video ya no abre.",
      ] },
      { p: [
        "Aparte, y sin relación con esa publicidad: Vatel fue aliado del programa. La marca se menciona en el ",
        ep(ESPECIAL_200, "episodio 200"),
        " (",
        yt(ESPECIAL_200, 1900, "minuto 31:40"),
        "). La mención es a la marca como aliada, no a esa campaña de 2016.",
      ] },
      { h2: "Por qué se nos quedaron", id: "por-que" },
      { p: [
        "Lo conversamos con calma en ",
        ep(PUBLICIDAD_FUTURO, "el episodio sobre los jingles que todavía repetimos"),
        ". La primera razón es la música: los que avanzaban de ronda tenían casi todos un jingle. Con el de Covencaucho nos pasó algo raro: ninguno recordaba que existiera y, al oírlo, el cerebro cantó la canción entera (",
        yt(PUBLICIDAD_FUTURO, 460, "minuto 7:40"),
        ").",
      ] },
      { p: [
        "La segunda es la repetición. Esos comerciales salían en televisión abierta, en muy pocos canales, y con un mes de pauta llegaban a casi todos los hogares. Hoy la atención está repartida en cientos de pantallas y lo que pega esta semana se olvida la siguiente (",
        yt(PUBLICIDAD_FUTURO, 210, "minuto 3:30"),
        ").",
      ] },
      { p: [
        "La tercera es la edad. En ",
        ep(PUBLICIDAD_GUSTA, "¿A la gente le gusta la publicidad?"),
        " salió el comercial de la niña de Plumrose como uno de los que más perduró, junto con la admisión de que mucho depende de los años que uno tenía cuando lo vio (",
        yt(PUBLICIDAD_GUSTA, 3359, "minuto 55:59"),
        ").",
      ] },
      { h2: "Lo que le deja a quien hace publicidad hoy", id: "leccion" },
      { p: [
        "En el programa discutimos una paradoja: sentimos que se usan menos jingles mientras TikTok hace circular canciones. Es una observación nuestra, no una medición de toda la publicidad. Nos sirve para preguntarnos si el sonido de una pieza lleva algo propio de la marca o solo la canción que está de moda. El resto de la conversación está en ",
        go("/marketing-edition", "Marketing Edition"),
        " y en ",
        go("/biblioteca/publicidad-y-marcas", "Publicidad y marcas"),
        " de la biblioteca.",
      ] },
    ],
    fragments: [
      { kind: "episodio", videoId: PUBLICIDAD_FUTURO, title: "Los jingles que todavía repetimos 20 años después", start: 0, text: "Pero todavía nos acordamos de un comercial de hace 30 años." },
      { kind: "episodio", videoId: PUBLICIDAD_FUTURO, title: "Los jingles que todavía repetimos 20 años después", start: 460, text: "se activó algo en mi cerebro que cantaba la canción completica." },
      { kind: "episodio", videoId: PUBLICIDAD_GUSTA, title: "¿A la gente le gusta la publicidad?", start: 3359, text: "Es el comercial de de la niñita de jamones de Plum Rose" },
    ],
    sources: [
      { videoId: PUBLICIDAD_FUTURO, title: "Los jingles que todavía repetimos 20 años después", published: "11 de febrero de 2026", start: 460 },
      { videoId: PUBLICIDAD_GUSTA, title: "¿A la gente le gusta la publicidad?", published: "11 de octubre de 2024", start: 3359 },
      { videoId: ESPECIAL_200, title: "Contesta por Tío Simón PT 2 | Especial 200 Vacílate Esto", published: "20 de mayo de 2026", start: 1900 },
    ],
    external: [{ label: "Reporte Guerra de Comerciales 2025", href: "https://www.vacilateesto.com/press/Reporte_Guerra_de_Comerciales_2025.pdf", note: "Reporte del proyecto, periodo 21 de noviembre a 21 de diciembre de 2025: 40.773 votos. El artículo no usa las cifras aproximadas que se dijeron de memoria en el episodio." },
      { label: "Revista Suroeste: Vatel celebra la alegría en su nueva campaña", href: VATEL_NOTA, note: "Nota del 16 de noviembre de 2016 sobre la campaña de Vatel de ese año: la alegría de cocinar y compartir. Enlazaba el comercial en YouTube, que al revisar este artículo el 29 de diciembre de 2026 ya no abre." }],
    related: [
      { label: "Marcas venezolanas que desaparecieron (y las que solo cambiaron)", href: "/blog/marcas-venezolanas-que-desaparecieron" },
      { label: "El comercial de Toddy y la niña", href: "/biblioteca/el-comercial-de-toddy-y-la-nina" },
      { label: "Marcas venezolanas que viven en tus recuerdos", href: "/blog/marcas-venezolanas-nostalgicas" },
      { label: "Marketing Edition", href: "/marketing-edition" },
      { label: "Publicidad en el archivo", href: "/temas/publicidad" },
    ],
    disclosure: "Harina P.A.N., Plumrose, Diablitos Underwood y Vatel han sido marcas aliadas de proyectos de Vacílate Esto. El torneo lo decidió el voto de la comunidad.",
  },
  {
    slug: "marcas-venezolanas-que-desaparecieron",
    h1: "Marcas venezolanas que desaparecieron: cuáles se fueron de verdad y cuáles solo cambiaron",
    seoTitle: "Marcas venezolanas que desaparecieron (y las que no) | Vacílate Esto",
    description: "Antes de decir que una marca venezolana desapareció conviene revisar: unas cambiaron de nombre, otras dejaron de anunciarse y otras siguen ahí. Con fuentes.",
    excerpt: "Muchas marcas que damos por desaparecidas cambiaron de nombre o dejaron de anunciarse. Revisamos casos con fuente y separamos la nostalgia del hecho.",
    keywords: "marcas venezolanas que desaparecieron, marcas venezolanas desaparecidas, telcel movistar, rctv cierre, marcas viejas de venezuela, nostalgia marcas venezolanas",
    tags: ["marcas", "nostalgia", "publicidad", "Venezuela"],
    category: "Marketing",
    minutes: 5,
    aliases: ["marcas que desaparecieron", "marcas venezolanas desaparecidas", "marcas que ya no existen", "telcel", "que paso con telcel"],
    blocks: [
      { p: ["Uno dice «esa marca desapareció» con mucha seguridad y poca evidencia. Cuando nos pusimos a revisar los comerciales de nuestra infancia nos dimos cuenta de que lo que había desaparecido, casi siempre, era el comercial."] },
      { p: [
        "Esta lista es corta a propósito: solo entran casos que pudimos comprobar o que salieron en el programa. Para el recorrido sentimental ya existe ",
        go("/blog/marcas-venezolanas-nostalgicas", "Marcas venezolanas que viven en tus recuerdos"),
        ".",
      ] },
      { h2: "Una que sí dejó de operar: Viasa", id: "viasa" },
      { p: ["Este caso es investigación adicional; no lo atribuimos a una conversación del programa. ",
        go("https://ipsnoticias.net/1997/01/venezuela-iberia-cancela-operaciones-en-viasa/", "IPS informó el 23 de enero de 1997"),
        " de la suspensión de los vuelos de Viasa. Una ",
        go("https://www.ecoi.net/en/document/1161691.html", "consulta de la Junta de Inmigración y Refugiados de Canadá de marzo de 1997"),
        " recogió que la liquidación había comenzado el 23 de enero y que ya no se podían comprar boletos. Aquí hablamos de una aerolínea que dejó de operar, no de una marca que simplemente dejó de salir en televisión."] },
      { h2: "Se fue la marca, siguió el servicio: Telcel", id: "telcel" },
      { p: [
        "El comercial de la cobertura de Telcel, el que termina en la Colonia Tovar, compitió en nuestra Guerra de Comerciales. La marca ya no existe con ese nombre: Telefónica compró la operación y lanzó Movistar en Venezuela en 2005, según la ",
        go(`${WIKI}Movistar_(Venezuela)`, "ficha de Movistar Venezuela"),
        ". Es un cambio de nombre: las líneas siguieron funcionando.",
      ] },
      { h2: "Se apagó la señal: RCTV en televisión abierta", id: "rctv" },
      { p: [
        "Cuando hablamos de por qué aquellos comerciales llegaban a todo el país, nombramos los canales donde salían: RCTV, Venevisión y Televen (",
        yt(PUBLICIDAD_FUTURO, 210, "minuto 3:30"),
        "). De los tres, RCTV dejó de transmitir en señal abierta el 27 de mayo de 2007, según su ",
        go(`${WIKI}RCTV`, "ficha en Wikipedia"),
        ". Aquí sí desapareció algo que todos usábamos: un canal en el televisor de la casa.",
      ] },
      { h2: "Desapareció el comercial, no el producto", id: "comercial" },
      { p: [
        "Este es el grupo más grande y el que más confunde. Harina P.A.N., Plumrose y Diablitos están en el mercado; lo que dejó de verse fue aquella pauta que se repetía todas las noches. Lo dijimos tal cual en ",
        ep(PUBLICIDAD_FUTURO, "el episodio"),
        ": son piezas que siguen en la cabeza de la gente aunque algunas dejaron de salir (",
        yt(PUBLICIDAD_FUTURO, 110, "minuto 1:50"),
        "). Y con ellas se fue un recurso completo, el jingle.",
      ] },
      { h2: "Regresos: el comercial que volvieron a grabar", id: "regresos" },
      { p: [
        "El único regreso del que hablamos en el programa es el de un comercial: el de la niña de Plumrose tuvo una nueva versión años después, y en la mesa quedó dicho que no hacía falta (",
        yt(PUBLICIDAD_GUSTA, 3359, "minuto 55:59"),
        "). De marcas venezolanas que hayan salido del mercado y vuelto no encontramos un caso que pudiéramos respaldar con una fuente, así que no ponemos ninguno.",
      ] },
      { h2: "La nostalgia hace el resto", id: "nostalgia" },
      { p: [
        "En ",
        ep(MARCAS_RECUERDOS, "Marcas que viven en tus recuerdos"),
        " salió una idea que explica por qué nos duele tanto que una marca se vaya: las marcas que nos acompañan sirven para comprobar que algo sigue en pie en un mundo donde todo cambia (",
        yt(MARCAS_RECUERDOS, 1260, "minuto 21:00"),
        "). Por eso a veces damos por desaparecida una marca que solo dejó de hablarnos.",
      ] },
      { h2: "Cómo comprobar si una marca desapareció", id: "comprobar" },
      { ul: [
        ["Busca si cambió de nombre o de dueño: es lo más frecuente."],
        ["Revisa si el producto sigue en el anaquel aunque ya no tenga publicidad."],
        ["Separa la marca del comercial: que no la veas en televisión no dice nada del producto."],
        ["Desconfía de las listas sin fecha ni fuente, incluida la memoria de uno."],
      ] },
      { p: ["Si conoces un caso con respaldo que debería estar aquí, cuéntanoslo en los comentarios de cualquier video y lo revisamos."] },
    ],
    fragments: [
      { kind: "episodio", videoId: MARCAS_RECUERDOS, title: "Marcas que viven en tus recuerdos", start: 1260, text: "validar nuestra permanencia en un mundo tan volátil donde todo desaparece." },
      { kind: "episodio", videoId: PUBLICIDAD_FUTURO, title: "Los jingles que todavía repetimos 20 años después", start: 210, text: "Esos comerciales eran salían en la televisión Nacional Abierta, eh básicamente RCTV y Televen." },
      { kind: "episodio", videoId: PUBLICIDAD_FUTURO, title: "Los jingles que todavía repetimos 20 años después", start: 110, text: "aunque ya dejaron de salir algunas de ellas, pero crearon momentos y recuerdos muy notorios" },
    ],
    sources: [
      { videoId: MARCAS_RECUERDOS, title: "Marcas que viven en tus recuerdos", published: "27 de marzo de 2026", start: 1260 },
      { videoId: PUBLICIDAD_FUTURO, title: "Los jingles que todavía repetimos 20 años después", published: "11 de febrero de 2026", start: 210 },
      { videoId: PUBLICIDAD_GUSTA, title: "¿A la gente le gusta la publicidad?", published: "11 de octubre de 2024", start: 3359 },
    ],
    external: [
      { label: "IPS: Iberia cancela operaciones en Viasa", href: "https://ipsnoticias.net/1997/01/venezuela-iberia-cancela-operaciones-en-viasa/", note: "Noticia del 23 de enero de 1997 sobre el cese de operaciones. Investigación adicional, no relato atribuido al programa." },
      { label: "Junta de Inmigración y Refugiados de Canadá: información sobre Viasa", href: "https://www.ecoi.net/en/document/1161691.html", note: "Documento del 27 de marzo de 1997: entrevista con un representante de Viasa sobre el comienzo de la liquidación y la imposibilidad de comprar boletos." },
      { label: "Movistar (Venezuela) (Wikipedia)", href: `${WIKI}Movistar_(Venezuela)`, note: "En 2005 Telefónica adquiere Telcel y lanza la marca Movistar en el país." },
      { label: "RCTV (Wikipedia)", href: `${WIKI}RCTV`, note: "Fin de sus emisiones como canal de televisión en abierto el 27 de mayo de 2007." },
    ],
    related: [
      { label: "Comerciales venezolanos que marcaron nuestra infancia", href: "/blog/comerciales-venezolanos-que-marcaron-nuestra-infancia" },
      { label: "Marcas venezolanas que viven en tus recuerdos", href: "/blog/marcas-venezolanas-nostalgicas" },
      { label: "Harina P.A.N. en la biblioteca", href: "/biblioteca/harina-pan" },
      { label: "Nostalgia y cultura popular", href: "/biblioteca/nostalgia-y-cultura-popular" },
      { label: "Marcas y branding en el archivo", href: "/temas/marcas-y-branding" },
    ],
    disclosure: "Harina P.A.N., Plumrose y Diablitos Underwood han sido marcas aliadas de proyectos de Vacílate Esto.",
  },
  {
    slug: "donde-comer-ramen-en-caracas-segun-tu-gusto",
    h1: "Dónde comer ramen en Caracas según lo que te gusta",
    seoTitle: "Dónde comer ramen en Caracas según tu gusto | Vacílate Esto",
    description: "Una guía para escoger ramen en Caracas por tipo de caldo, fideo y antojo, armada con lo que probamos y dijimos en los diez episodios de la Ruta del Ramen.",
    excerpt: "Tonkotsu, shoyu, miso, sabor criollo o cadena con picante: a dónde ir según tu antojo, con lo que dijimos en cada episodio de la Ruta del Ramen.",
    keywords: "dónde comer ramen en caracas, mejor ramen de caracas, ramen caracas, ruta del ramen, noraneko, omono, ávila tei, tonkotsu caracas",
    tags: ["ramen", "Caracas", "gastronomía", "Ruta del Ramen"],
    category: "Gastronomía",
    minutes: 5,
    aliases: ["donde comer ramen en caracas", "mejor ramen de caracas", "ramen en caracas", "ruta del ramen", "tonkotsu en caracas", "noraneko"],
    blocks: [
      { p: ["«¿Cuál es el mejor ramen de Caracas?» es la pregunta que más nos llega y la que peor se responde. Depende de qué te provoca: un caldo denso, uno ligero, un fideo que aguante o unas gyozas para picar."] },
      { p: [
        "Esta guía no repite el orden de la ",
        go("/blog/ruta-del-ramen-caracas", "Ruta del ramen en Caracas"),
        ". Aquí los lugares van por antojo, con lo que dijimos al probarlos entre enero y abril de 2025. Los restaurantes cambian: tómalo como el punto de partida y no como una sentencia.",
      ] },
      { h2: "Cómo probamos", id: "metodo" },
      { p: [
        "En cada visita evaluamos lo mismo: caldo, fideos, toppings, aceites y tare, del uno al cinco. Y siempre repetimos la advertencia que dejamos en ",
        ep(RAMEN.avilaTei, "el episodio de Ávila Tei"),
        ": es la opinión de un día (",
        yt(RAMEN.avilaTei, 260, "minuto 4:20"),
        ").",
      ] },
      { h2: "Escoge por antojo", id: "antojo" },
      { ul: [
        ["Si quieres un tonkotsu completo, con fideo hecho en casa: ", ep(RAMEN.noraneko, "Noraneko"), ". Le pusimos cinco en caldo y de sus fideos dijimos que eran los mejores que habíamos comido. Cuando grabamos todavía no había abierto formalmente."],
        ["Si quieres tonkotsu en un sitio de toda la vida: ", ep(RAMEN.avilaTei, "Ávila Tei"), ". Recomendamos ir por el tonkotsu y no por el shoyu; los fideos nos parecieron el punto flojo."],
        ["Si prefieres un shoyu suave con vegetales a la japonesa: ", ep(RAMEN.omono, "Omono"), ". Salimos diciendo que en Caracas hay buen ramen."],
        ["Si te gusta el ramen con acento criollo: ", ep(RAMEN.cachicamero, "El Cachicamero"), ". El caldo es ligero y con capas, y sus gyozas se llevaron un cinco."],
        ["Si te importa el cerdo: ", ep(RAMEN.taiko, "Taiko"), ". El corte nos pareció perfecto; al fideo le faltó agarrar el caldo."],
        ["Si quieres miso y buenas gyozas: ", ep(RAMEN.itto, "Itto, en Santa Rosa"), ". El caldo tiene mucha presencia de miso, aunque nos pareció de base industrial."],
        ["Si vas por tonkotsu o costilla con vista a la ciudad: ", ep(RAMEN.ramenBar, "Ramen Bar"), ". Nos sorprendió el cilantro, que no es usual en un plato japonés."],
        ["Si quieres variedad y picante: ", ep(RAMEN.ajisen, "Ajisen Ramen"), ", la cadena, con varias versiones picantes en la carta."],
      ] },
      { p: [
        "En el primer episodio visitamos Yatai y Sake, y fuera de Caracas nos comimos uno de los mejores platos de toda la ruta en una casa en la península de Paria, que quedó como ",
        ep(RAMEN.paria, "bonus"),
        ".",
      ] },
      { h2: "Cómo reconocer un buen plato", id: "senales" },
      { ul: [
        ["El caldo se prueba primero y solo. Si tiene capas de sabor, vas bien."],
        ["El fideo debe retener caldo. Si chorrea y no agarra, a nosotros nos gusta menos; esa textura por sí sola no prueba cómo se fabricó."],
        ["El huevo de ramen va marinado y con la yema cremosa. Un huevo duro cualquiera es mala señal."],
        ["El cerdo dice mucho de la rotación del local: grosor, grasa y frescura."],
      ] },
      { p: [
        "Para más comida con criterio están ",
        go("/comiendo", "Comiendo"),
        " y el tema ",
        go("/temas/ramen-y-the-rameniers", "Ramen y The Rameniers"),
        " del archivo.",
      ] },
    ],
    fragments: [
      { kind: "episodio", videoId: RAMEN.avilaTei, title: "Tonkotsu en Caracas: Ávila Tei (Ruta del Ramen, episodio 3)", start: 260, text: "Volvemos a insistir, esta es meramente una opinión de un día, un momento, una situación emocional particular." },
      { kind: "episodio", videoId: RAMEN.omono, title: "Omono (Ruta del Ramen, episodio 4)", start: 160, text: "Tenemos un buen ramen en Caracas." },
      { kind: "episodio", videoId: RAMEN.noraneko, title: "Noraneko (Ruta del Ramen, episodio 8)", start: 109, text: "Son los mejores noodles que he comido en toda mi vida" },
    ],
    sources: [
      { videoId: RAMEN.avilaTei, title: "Tonkotsu en Caracas: Ávila Tei (Ruta del Ramen, episodio 3)", published: "enero de 2025", start: 260 },
      { videoId: RAMEN.omono, title: "Omono (Ruta del Ramen, episodio 4)", published: "enero de 2025", start: 160 },
      { videoId: RAMEN.noraneko, title: "Noraneko (Ruta del Ramen, episodio 8)", published: "enero de 2025", start: 109 },
      { videoId: RAMEN.ajisen, title: "Ajisen Ramen (último episodio de la Ruta del Ramen)", published: "abril de 2025", start: 310 },
    ],
    external: [],
    related: [
      { label: "Ruta del ramen en Caracas: los 10 mejores spots", href: "/blog/ruta-del-ramen-caracas" },
      { label: "Comiendo: rutas gastronómicas", href: "/comiendo" },
      { label: "Ramen y The Rameniers en el archivo", href: "/temas/ramen-y-the-rameniers" },
      { label: "El sushi de salmón no es japonés", href: "/biblioteca/sushi-de-salmon" },
      { label: "Gastronomía en la biblioteca", href: "/biblioteca/gastronomia" },
    ],
  },
  {
    slug: "lugares-mas-impresionantes-de-venezuela",
    h1: "Los lugares más impresionantes de Venezuela, con historias de expediciones",
    seoTitle: "Los lugares más impresionantes de Venezuela | Vacílate Esto",
    description: "Roraima, la Sierra Nevada, el Naiguatá, Paria, el Salto Ángel y el Catatumbo: ocho lugares de Venezuela con las historias de quienes llegaron hasta ellos.",
    excerpt: "Ocho lugares de Venezuela y las historias de quienes llegaron hasta ellos: las nuestras en las cumbres y las de invitados que pasaron años en la selva.",
    keywords: "lugares más impresionantes de venezuela, lugares turísticos de venezuela, roraima, salto ángel, relámpago del catatumbo, playa medina, sierra nevada, tepuyes",
    tags: ["viajes", "Venezuela", "expediciones", "tepuyes"],
    category: "Viajes",
    minutes: 6,
    aliases: ["lugares mas impresionantes de venezuela", "lugares de venezuela", "sitios turisticos de venezuela", "que conocer en venezuela", "historias de expediciones"],
    blocks: [
      { p: ["Un lugar impresiona más cuando viene con el cuento de alguien que llegó hasta allá. Esta lista no tiene orden de mejor a peor: va de la cumbre a la costa."] },
      { h2: "1. Roraima, la cima donde grabamos", id: "roraima" },
      { p: [
        "Después de tres días de camino grabamos un episodio arriba. Allí contamos la leyenda pemón del árbol de la vida: el tepuy sería el tronco que quedó cuando lo cortaron, y por eso la comunidad entiende la cima como la casa de sus dioses (",
        yt(RORAIMA, 1260, "minuto 21:00"),
        "). Del camino nos quedó el Paso de las Lágrimas, la caída de agua que te baña antes de llegar, y ",
        yt("vaPZ20q2aYY", 0, "la Ventana"),
        ", con el Kukenán enfrente.",
      ] },
      { h2: "2. La Sierra Nevada y el Pico Bolívar", id: "sierra-nevada" },
      { p: [
        "Llegamos al busto el 21 de noviembre de 2026. En ",
        ep(NEVADOS, "el episodio de Los Nevados"),
        " un guía nos contó que la silueta de picos que hoy se ve era una corona completa unida por glaciares (",
        yt(NEVADOS, 180, "minuto 3:00"),
        "). El episodio final se puede ver ",
        yt(BOLIVAR_FINAL, 200, "desde el minuto 3:20"),
        ".",
      ] },
      { h2: "3. El Pico Naiguatá", id: "naiguata" },
      { p: [
        "El techo de Caracas, a 2.765 metros. Fue la primera cumbre de ",
        go("/podcast-en-la-cumbre", "Podcast en la Cumbre"),
        " y en el episodio contamos quiénes lograron el primer ascenso documentado (",
        yt(NAIGUATA_1, 1010, "minuto 16:50"),
        ").",
      ] },
      { h2: "4. Paria y Playa Medina", id: "paria" },
      { p: [
        "En ",
        ep(PARIA, "Paria te cambia"),
        " hablamos de la playa y de la selva que hay que atravesar para llegar a las vecinas. En un Cuento dijimos además que la foto de Playa Medina se usó durante años para promocionar a Venezuela afuera. ",
        yt("OebZ2horRa8", 0, "Ese Cuento está aquí"),
        ".",
      ] },
      { h2: "5. Los tepuyes y la selva, contados por quien vivió allí", id: "selva" },
      { p: [
        "En ",
        ep(BREWER, "el episodio con los Brewer-Carías"),
        " uno de los invitados contó que pasó cuatro años seguidos en el cerro La Neblina y que su manera de vivir es quedarse en expedición, durmiendo en el suelo y aguantando frío y calor (",
        yt(BREWER, 1110, "minuto 18:30"),
        "). Es el mejor recordatorio de que hay una Venezuela a la que casi nadie llega.",
      ] },
      { h2: "6. El Salto Ángel", id: "salto-angel" },
      { p: [
        "Contamos que Jimmy Angel no fue el primero en verlo. La historia completa, con su fragmento, está en la ficha ",
        go("/biblioteca/salto-angel", "El Salto Ángel antes de Jimmy Angel"),
        ".",
      ] },
      { h2: "7. El relámpago del Catatumbo", id: "catatumbo" },
      { p: [
        "Sobre el lago de Maracaibo. En el Cuento dijimos que tiene un récord Guinness desde 2014 por su actividad. ",
        yt("YsODAkDWbdw", 0, "Aquí lo echamos"),
        ".",
      ] },
      { h2: "8. Los Roques y la cueva de cuarzo de Macanao", id: "islas" },
      { p: [
        "Dos paradas de mar. De Los Roques contamos que la gente ya iba desde la colonia, y está en ",
        go("/biblioteca/los-roques", "su ficha"),
        ". En Margarita, en San Francisco de Macanao, hay una cueva que llaman la catedral de cuarzo; ",
        yt("WD8D8ykFNOI", 0, "le dedicamos un Cuento"),
        ". Más lugares así están en ",
        go("/metraje", "Metraje"),
        ".",
      ] },
      { h2: "Antes de ir", id: "antes" },
      { p: [
        "Varios de estos lugares exigen guía, permisos y días de camino. Si estás sacando cuentas, revisa ",
        go("/blog/cuanto-cuesta-subir-el-roraima", "cuánto cuesta subir el Roraima"),
        " y ",
        go("/blog/cuanto-cuesta-subir-el-pico-bolivar", "cuánto cuesta subir el Pico Bolívar"),
        ".",
      ] },
    ],
    fragments: [
      { kind: "episodio", videoId: NEVADOS, title: "Así se vive en Los Nevados", start: 180, text: "Hoy en día esta silueta que uno ve de montañas era una corona completa conectada por glaciares." },
      { kind: "episodio", videoId: BREWER, title: "Descubriendo selvas y tepuyes con los Brewer-Carías", start: 1110, text: "Por ejemplo, estoy en el cerro la neblina. Cuatro años. Consegutivos en la selva." },
      { kind: "episodio", videoId: RORAIMA, title: "Roraima: 2.000 millones de años de ancestralidad", start: 1260, text: "la leyenda Pemón de que esta era el árbol de la vida" },
      { kind: "short", videoId: "MKsjChaz2gE", title: "El Paso de las Lágrimas: el bautizo del Roraima", start: 0, text: "Este tramo se llama el paso de las lágrimas. Es una caída de agua gigante que te baña justo antes de llegar a la cima." },
    ],
    sources: [
      { videoId: RORAIMA, title: "Roraima: 2.000 millones de años de ancestralidad (Podcast en la Cumbre)", published: "23 de noviembre de 2025", start: 1260 },
      { videoId: NEVADOS, title: "Así se vive en Los Nevados: el pueblo más aislado de Mérida", published: "10 de diciembre de 2026", start: 180 },
      { videoId: BREWER, title: "Descubriendo selvas y tepuyes con los Brewer-Carías", published: "30 de octubre de 2025", start: 1110 },
      { videoId: PARIA, title: "Paria te cambia: historias desde Playa Medina", published: "noviembre de 2024", start: 1960 },
      { videoId: NAIGUATA_1, title: "Podcast en la Cumbre: Naiguatá", published: "agosto de 2025", start: 1010 },
    ],
    external: [],
    related: [
      { label: "El Salto Ángel antes de Jimmy Angel", href: "/biblioteca/salto-angel" },
      { label: "Los Roques en la biblioteca", href: "/biblioteca/los-roques" },
      { label: "Metraje: lugares e historias", href: "/metraje" },
      { label: "Podcast en la Cumbre: la trilogía", href: "/podcast-en-la-cumbre" },
      { label: "Rutas de senderismo en Caracas, comparadas", href: "/blog/rutas-de-senderismo-en-caracas-comparadas" },
      { label: "Turismo en Venezuela en el archivo", href: "/temas/turismo-en-venezuela" },
    ],
  },
];

export const articuloBySlug = (slug: string) => ARTICULOS.find((a) => a.slug === slug);
export const ARTICULOS_TRANSCRIPT_NOTE = TRANSCRIPT_NOTE;

const inlineText = (i: Inline) => (typeof i === "string" ? i : "em" in i ? i.em : i.t);
export const articleBlockText = (b: ArticleBlock) =>
  "h2" in b ? b.h2 : "p" in b ? b.p.map(inlineText).join("") : b.ul.map((li) => li.map(inlineText).join("")).join("\n");
export const articuloWordCount = (a: Articulo) => a.blocks.map(articleBlockText).join(" ").split(/\s+/).filter(Boolean).length;
/** Todos los enlaces del cuerpo, de las fuentes y de los relacionados. */
export const articuloLinks = (a: Articulo): string[] => {
  const inl = (xs: Inline[]) => xs.flatMap((i) => (typeof i === "object" && "href" in i ? [i.href] : []));
  return [
    ...a.blocks.flatMap((b) => ("p" in b ? inl(b.p) : "ul" in b ? b.ul.flatMap(inl) : [])),
    ...a.external.map((e) => e.href),
    ...a.related.map((r) => r.href),
  ];
};

/** Accesos directos del buscador hacia los artículos. */
export const ARTICULO_SHORTCUTS = ARTICULOS.map((a) => ({ kind: "artículo" as const, label: a.h1, path: articuloPath(a.slug), aliases: a.aliases }));

const SITE = "https://www.vacilateesto.com";
/** Artículo con sus tramos de video como Clip, para la página y para el HTML inicial. */
export const articuloJsonLd = (a: Articulo) => {
  const url = `${SITE}${articuloPath(a.slug)}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#fuentes`,
    url,
    name: a.h1,
    inLanguage: "es-VE",
    isPartOf: { "@id": `${SITE}/#website` },
    hasPart: a.fragments.map((f) => ({
      "@type": "Clip", name: f.title, startOffset: f.start, url: youtubeAt(f.videoId, f.start),
      isPartOf: { "@type": "VideoObject", name: f.title, url: f.kind === "episodio" ? `${SITE}${episodePath(f.videoId)}` : `https://www.youtube.com/watch?v=${f.videoId}` },
    })),
    citation: a.external.map((e) => ({ "@type": "CreativeWork", name: e.label, url: e.href })),
  };
};
