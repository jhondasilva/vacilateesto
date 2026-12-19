/**
 * Archivo de prensa revisado el 19 de diciembre de 2026 con fuentes públicas.
 * Los títulos, medios y URLs se conservan tal como figuran en cada fuente; no editar a mano.
 */
export type PressTopic = "podcast-eterno" | "podcast-en-la-cumbre" | "radio-ia" | "television" | "pelotica-festivales";
export type PressKind = "cobertura" | "entrevista" | "republicacion" | "version-idioma" | "emisora" | "ficha-festival";
export type PressLink = { topic: PressTopic; outlet: string; kind: PressKind; title: string; url: string };

export const PRESS_REVIEW_DATE = "2026-12-19";

export const PRESS_TOPICS: { id: PressTopic; label: string }[] = [
  { id: "podcast-eterno", label: "El Podcast Eterno" },
  { id: "podcast-en-la-cumbre", label: "Podcast en la Cumbre" },
  { id: "radio-ia", label: "Radio e inteligencia artificial" },
  { id: "television", label: "Televisión" },
  { id: "pelotica-festivales", label: "Pelotica de Goma y festivales" },
];

/** Tipos de enlace: el archivo distingue cobertura propia de cada medio, republicaciones y fichas. */
export const PRESS_KINDS: { id: PressKind; label: string; plural: string }[] = [
  { id: "cobertura", label: "Cobertura", plural: "coberturas" },
  { id: "entrevista", label: "Entrevista", plural: "entrevista" },
  { id: "republicacion", label: "Nota o republicación indicada en la página", plural: "notas o republicaciones" },
  { id: "version-idioma", label: "Versión en portugués", plural: "versión en portugués" },
  { id: "emisora", label: "Emisora", plural: "página de emisora" },
  { id: "ficha-festival", label: "Ficha del festival", plural: "ficha de festival" },
];

export const PRESS_LINKS: PressLink[] = [
  { topic: "podcast-eterno", outlet: "mundour.com", kind: "cobertura", title: "Creadores venezolanos buscan romper el récord mundial del «podcast más largo» con 40 horas ininterrumpidas de transmisión | Mundo UR - Un mundo de información - Unión Radio - Noticias de Venezuela", url: "https://mundour.com/2022/07/06/creadores-venezolanos-buscan-romper-el-record-mundial-del-podcast-mas-largo-con-40-horas-ininterrumpidas-de-transmision/" },
  { topic: "podcast-eterno", outlet: "elestimulo.com", kind: "republicacion", title: "El podcast eterno: 40 horas de transmisión en vivo para romper el récord mundial", url: "https://elestimulo.com/eventos-bienmesabe/2022-07-06/el-podcast-eterno-40-horas-de-transmision-en-vivo-para-romper-el-record-mundial/" },
  { topic: "podcast-eterno", outlet: "eldiario.com", kind: "cobertura", title: "El Podcast Eterno: el más largo del mundo", url: "https://eldiario.com/2022/07/30/podcast-eterno-mas-largo-del-mundo/" },
  { topic: "podcast-eterno", outlet: "noticiaalminuto.com", kind: "cobertura", title: "¡40 HORAS INITERRUMPIDAS! Venezuela suma nuevo Récord Guinness con «El Podcast Eterno» - Noticia al Minuto", url: "https://noticiaalminuto.com/40-horas-initerrumpidas-venezuela-suma-nuevo-record-guinness-con-el-podcast-eterno/" },
  { topic: "podcast-eterno", outlet: "maduradas.com", kind: "republicacion", title: "Falta poco para que venezolanos finalicen el “podcast eterno” con el que esperan lograr un récord Guinness con 40 horas de transmisión ininterrumpidas", url: "https://maduradas.com/faltan-pocas-horas-venezolanos-finalicen-podcast-eterno-esperan-lograr-record-guinness-40-horas-transmision-ininterrumpidas/" },
  { topic: "podcast-eterno", outlet: "agendaculturalccsblog.wordpress.com", kind: "cobertura", title: "En busca del récord del podcast más largo – Agenda Cultural CCS", url: "https://agendaculturalccsblog.wordpress.com/2022/07/10/en-busca-del-record-del-podcast-mas-largo/" },
  { topic: "podcast-eterno", outlet: "hispanopost.com", kind: "cobertura", title: "El podcast más largo del mundo es venezolano: \"Quisimos que viniera Guinness pero era sumamente costoso\" - HispanoPost", url: "https://hispanopost.com/el-podcast-mas-largo-del-mundo-es-venezolano-quisimos-que-viniera-guinness-pero-era-sumamente-costoso/" },
  { topic: "podcast-en-la-cumbre", outlet: "acn.com.ve", kind: "cobertura", title: "Vacílate Esto graba el primer podcast desde la cima del Monte Roraima", url: "https://acn.com.ve/vacilate-esto-roraima/" },
  { topic: "podcast-en-la-cumbre", outlet: "contrapunto.com", kind: "republicacion", title: "El pódcast Vacílate Esto alcanza la cima del Pico Bolívar y documenta su ascenso en transmisiones en vivo - Contrapunto.com", url: "https://contrapunto.com/cultura/eventos/el-podcast-vacilate-esto-alcanza-la-cima-del-pico-bolivar-y-documenta-su-ascenso-en-transmisiones-en-vivo/" },
  { topic: "podcast-en-la-cumbre", outlet: "orquideadigital.com", kind: "cobertura", title: "Por primera vez un Podcast llega a las alturas del Monte Roraima: Vacílate Esto conquista la cima | Orquídea Digital", url: "https://orquideadigital.com/por-primera-vez-un-podcast-llega-a-las-alturas-del-monte-roraima-vacilate-esto-conquista-la-cima/" },
  { topic: "podcast-en-la-cumbre", outlet: "agendaculturalccs.com", kind: "cobertura", title: "Vacílate Esto lleva su estudio de podcast a la cima del Pico Bolívar - Agenda Cultural CCS", url: "https://agendaculturalccs.com/blog/2026/11/17/vacilate-esto-estudio-podcast-cumbre-pico-bolivar-noviembre-2026/" },
  { topic: "podcast-en-la-cumbre", outlet: "contrapunto.com", kind: "republicacion", title: "“Podcast en la Cumbre” se prepara para ascender el Monte Roraima en su segunda expedición audiovisual | Contrapunto.com", url: "https://contrapunto.com/actualidad-3/viral/podcast-en-la-cumbre-se-prepara-para-ascender-el-monte-roraima-en-su-segunda-expedicion-audiovisual/" },
  { topic: "podcast-en-la-cumbre", outlet: "lavozdeltuy.com", kind: "republicacion", title: "Vacílate Esto: el ascenso al Pico Bolívar se vivió en directo - La Voz del Tuy", url: "https://lavozdeltuy.com/vacilate-esto-ascenso-al-pico-bolivar-en-directo/" },
  { topic: "podcast-en-la-cumbre", outlet: "contrapunto.com", kind: "republicacion", title: "El reto más alto de Vacílate Esto: preparan estudio de podcast en la cumbre del Pico Bolívar - Contrapunto.com", url: "https://contrapunto.com/cultura/entretenimiento/el-reto-mas-alto-de-vacilate-esto-preparan-estudio-de-podcast-en-la-cumbre-del-pico-bolivar/" },
  { topic: "podcast-en-la-cumbre", outlet: "correiodevenezuela.org", kind: "cobertura", title: "Venezolanos buscan batir récord mundial con la grabación de un podcast en la cima del Pico Bolívar - Correio de Venezuela ESPAÑOL", url: "https://correiodevenezuela.org/espanol/venezolanos-buscan-batir-record-mundial-con-la-grabacion-de-un-podcast-en-la-cima-del-pico-bolivar-3/" },
  { topic: "podcast-en-la-cumbre", outlet: "correiodevenezuela.com", kind: "version-idioma", title: "Venezuelanos procuram bater recorde mundial com a gravação de um podcast no topo do Pico Bolívar - Correio de Venezuela PORTUGUÉS", url: "https://correiodevenezuela.com/portugues/venezuelanos-procuram-bater-recorde-mundial-com-a-gravacao-de-um-podcast-no-topo-do-pico-bolivar-2/" },
  { topic: "podcast-en-la-cumbre", outlet: "agendaculturalccsblog.wordpress.com", kind: "cobertura", title: "Por primera vez un podcast llega a las alturas del Monte Roraima: Vacílate Esto conquista la cima – Agenda Cultural CCS", url: "https://agendaculturalccsblog.wordpress.com/2025/11/13/vacilate-esto-conquista-la-cima-monte-roraima/" },
  { topic: "radio-ia", outlet: "asilodigital.com", kind: "cobertura", title: "El primer programa radial con IA en Venezuela", url: "https://www.asilodigital.com/p/radio-venezolana-vacilate-esto-ia" },
  { topic: "radio-ia", outlet: "produ.com", kind: "cobertura", title: "‘Vacílate Esto IA’: el primer programa de radio en Venezuela hecho 100% con Inteligencia Artificial - PRODU", url: "https://www.produ.com/mercadeo/noticias/vacilate-esto-ia-primer-programa-radio-inteligencia-artificial-venezuela/" },
  { topic: "radio-ia", outlet: "lacalle.com.ve", kind: "cobertura", title: "“Vacílate esto IA”: Primer programa de radio en Venezuela realizado 100% con IA - Diario La Calle", url: "https://lacalle.com.ve/vacilate-esto-ia-primer-programa-de-radio-en-venezuela-realizado-100-con-ia/" },
  { topic: "radio-ia", outlet: "publiservicios.2001online.com", kind: "republicacion", title: "Primer programa de radio con inteligencia artificial en Venezuela", url: "https://publiservicios.2001online.com/curiosidades/primer-programa-de-radio-con-inteligencia-artificial-en-venezuela-202531812190" },
  { topic: "radio-ia", outlet: "elfarandi.com", kind: "cobertura", title: "\"Vacílate Esto IA\", el programa de radio que establece un nuevo estándar en la radiodifusión venezolana con inteligencia artificial", url: "https://www.elfarandi.com/2025/03/19/vacilate-esto-ai-radio-en-venezuela/" },
  { topic: "radio-ia", outlet: "cg.com.ve", kind: "cobertura", title: "Vacílate esto IA: Primer programa de radio en Venezuela realizado 100% con Inteligencia Artificial | CG Latin Magazine", url: "https://cg.com.ve/vacilate-esto-ia-primer-programa-de-radio-en-venezuela-realizado-100-con-inteligencia-artificial/" },
  { topic: "radio-ia", outlet: "hispanopost.com", kind: "cobertura", title: "Debutó “Vacílate Esto IA”, el primer programa de radio en Venezuela realizado 100% con inteligencia artificial - HispanoPost", url: "https://hispanopost.com/debuto-vacilate-esto-ia-el-primer-programa-de-radio-en-venezuela-realizado-100-con-inteligencia-artificial/" },
  { topic: "radio-ia", outlet: "elperiodiquito.com", kind: "republicacion", title: "Primer programa de radio con IA en Venezuela | El Periodiquito", url: "https://elperiodiquito.com/mas/curiosidades/6215/primer-programa-de-radio-con-ia-en-venezuela/" },
  { topic: "television", outlet: "televen.com", kind: "emisora", title: "Ficha de Vacílate Esto en Televen", url: "https://televen.com/vacilate-esto/" },
  { topic: "pelotica-festivales", outlet: "elimpulso.com", kind: "cobertura", title: "▷ #PulsoEmpresarial Vacílate Esto, anuncia el primer torneo de Pelotica de Goma - El Impulso", url: "https://www.elimpulso.com/2023/12/28/pulsoempresarial-vacilate-esto-anuncia-el-primer-torneo-de-pelotica-de-goma/" },
  { topic: "pelotica-festivales", outlet: "ligiavelasquez.com", kind: "cobertura", title: "Pelotica de Goma: el rescate por los deportes tradicionales venezolanos — Ligia Velásquez", url: "https://www.ligiavelasquez.com/random/2023/12/13/pelotica-de-goma-el-rescate-por-los-deportes-tradicionales-venezolanos" },
  { topic: "pelotica-festivales", outlet: "con-cafe.com", kind: "cobertura", title: "Se viene el torneo de pelotica de goma \"Vacilate Esto\" con Movilnet E de patrocinante más grande - Con-cafe.com", url: "https://www.con-cafe.com/2024/01/15/se-viene-el-torneo-de-pelotica-de-goma-vacilate-esto-con-movilnet-e-de-patrocinante-mas-grande/" },
  { topic: "pelotica-festivales", outlet: "intervez.com", kind: "cobertura", title: "“Vacílate Esto” anuncio el primer torneo de Pelotica de Goma – Intervez", url: "https://intervez.com/vacilate-esto-anuncio-el-primer-torneo-de-pelotica-de-goma/" },
  { topic: "pelotica-festivales", outlet: "eldiario.com", kind: "entrevista", title: "Los creadores del Torneo de Pelotica de Goma Vacílate Esto", url: "https://eldiario.com/2024/01/25/creadores-torneo-pelotica-de-goma-vacilate-esto/" },
  { topic: "pelotica-festivales", outlet: "eldiario.com", kind: "cobertura", title: "Los detalles de la tercera edición del Torneo Pelotica de Goma Vacílate Esto", url: "https://eldiario.com/2025/09/02/detalles-tercera-edicion-torneo-pelotica-de-goma-vacilate-esto/" },
  { topic: "pelotica-festivales", outlet: "acn.com.ve", kind: "republicacion", title: "Torneo de Pelotica de Goma promovido por \"Vacílate Esto\" llega para no dejar que muera", url: "https://acn.com.ve/torneo-de-pelotica-de-goma/" },
  { topic: "pelotica-festivales", outlet: "clios.com", kind: "ficha-festival", title: "VACÍLATE ESTO: SAVING PELOTICA DE GOMA - The Clios", url: "https://clios.com/winners-gallery/details/198505" },
  { topic: "pelotica-festivales", outlet: "eldiario.com", kind: "cobertura", title: "Torneo Pelotica de Goma Vacílate Esto: los detalles de la jornada inaugural", url: "https://eldiario.com/2025/09/13/torneo-pelotica-de-goma-vacilate-jornada-inaugural/" },
  { topic: "pelotica-festivales", outlet: "eldiario.com", kind: "cobertura", title: "Así es el estadio del Torneo Pelotica de Goma Vacílate Esto: el primero en Venezuela", url: "https://eldiario.com/2024/01/27/asi-es-el-estadio-del-torneo-pelotica-de-goma-vacilate/" },
  { topic: "pelotica-festivales", outlet: "eldiario.com", kind: "cobertura", title: "Torneo de Pelotica de Goma Vacílate Esto: las reglas", url: "https://eldiario.com/2024/01/08/torneo-pelotica-de-goma-vacilate-esto-reglas/" },
  { topic: "pelotica-festivales", outlet: "noticiaaldia.com", kind: "cobertura", title: "Se jugó el primer torneo oficial de pelotica de goma en Venezuela", url: "https://www.noticiaaldia.com/deportes/se-jugo-el-primer-torneo-oficial-de-pelotica-de-goma-en-venezuela/" },
  { topic: "pelotica-festivales", outlet: "eldiario.com", kind: "cobertura", title: "Torneo de Pelotica de Goma Vacílate Esto: ¿quiénes quedaron seleccionados en el draft? - El Diario Venezuela - elDiario.com", url: "https://eldiario.com/2024/01/23/torneo-de-pelotica-de-goma-vacilate-esto-seleccionados-draft/" },
  { topic: "pelotica-festivales", outlet: "produ.com", kind: "cobertura", title: "Venezuela obtiene un león con Saving Pelotica de Goma - PRODU", url: "https://www.produ.com/especiales/festival-de-cannes-lions-2025/noticias/venezuela-se-alza-en-cannes-con-un-leon-de-plata-para-saving-pelotica-de-goma-que-celebra-la-cultura-del-deporte-en-latam/" },
  { topic: "pelotica-festivales", outlet: "produ.com", kind: "cobertura", title: "Joffre Carmona de Buentipo: “El sueño nace de la colaboración” - PRODU", url: "https://www.produ.com/especiales/festival-de-cannes-lions-2025/noticias/joffre-carmona-de-buentipo-el-desafio-fue-inmenso-no-solo-era-rescatar-el-juego-sino-crear-toda-la-infraestructura-para-que-volviera-a-jugarse/" },
  { topic: "pelotica-festivales", outlet: "publicidadymercadeo.net", kind: "cobertura", title: "Primer Cannes Lion para el país | Publicidad y Mercadeo", url: "https://www.publicidadymercadeo.net/primer-cannes-lion-para-el-pais/" },
  { topic: "pelotica-festivales", outlet: "produ.com", kind: "cobertura", title: "Venezuela, Colombia, Argentina y México destacan con fútbol, legado y cultura de hinchas en Entertainment Lions for Sport - PRODU", url: "https://www.produ.com/especiales/festival-de-cannes-lions-2025/noticias/latinoamerica-se-impone-en-entertainment-lions-for-sport/?newsletter=910320" },
];

export const pressDomain = (url: string) => new URL(url).hostname.replace(/^www\./, "");
export const PRESS_DOMAIN_COUNT = new Set(PRESS_LINKS.map((l) => pressDomain(l.url))).size;

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export type PressFilter = { q?: string; topic?: string; kind?: string };

/** Filtro puro: tema y tipo exactos; el texto busca en título, medio y URL sin distinguir tildes. */
export const matchesPressFilter = (link: PressLink, { q = "", topic = "", kind = "" }: PressFilter) => {
  if (topic && link.topic !== topic) return false;
  if (kind && link.kind !== kind) return false;
  const terms = fold(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const hay = fold(`${link.title} ${link.outlet} ${link.url}`);
  return terms.every((t) => hay.includes(t));
};
