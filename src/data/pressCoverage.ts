/**
 * Archivo de prensa revisado el 19 de diciembre de 2026 con fuentes públicas.
 * Los títulos, medios y URLs se conservan tal como figuran en cada fuente; no editar a mano.
 */
export type PressTopic = "podcast-eterno" | "podcast-en-la-cumbre" | "radio-ia" | "television" | "pelotica-festivales" | "radio-television";
export type PressKind = "cobertura" | "entrevista" | "republicacion" | "version-idioma" | "emisora" | "programacion" | "emision" | "ficha-festival";
export type PressStage = "anuncio" | "resultado" | "retrospectiva";
export type PressCircuit = "union-radio" | "venevision" | "televen" | "fm-center-ivc";
export type PressLink = {
  topic: PressTopic;
  outlet: string;
  kind: PressKind;
  title: string;
  url: string;
  stage?: PressStage;
  syndication?: "EFE";
  circuit?: PressCircuit;
  channel?: string;
  context?: string;
  broadcasters?: string[];
};

export const PRESS_REVIEW_DATE = "2026-12-19";

export const PRESS_TOPICS: { id: PressTopic; label: string }[] = [
  { id: "podcast-eterno", label: "El Podcast Eterno" },
  { id: "podcast-en-la-cumbre", label: "Podcast en la Cumbre" },
  { id: "radio-ia", label: "Radio e inteligencia artificial" },
  { id: "television", label: "Televisión" },
  { id: "pelotica-festivales", label: "Pelotica de Goma y festivales" },
  { id: "radio-television", label: "Radio y televisión" },
];

/** Tipos de enlace: notas, entrevistas, programación y emisiones no son intercambiables. */
export const PRESS_KINDS: { id: PressKind; label: string; plural: string }[] = [
  { id: "cobertura", label: "Nota o cobertura", plural: "notas o coberturas" },
  { id: "entrevista", label: "Entrevista", plural: "entrevistas" },
  { id: "republicacion", label: "Nota o republicación indicada en la página", plural: "notas o republicaciones" },
  { id: "version-idioma", label: "Versión en portugués", plural: "versión en portugués" },
  { id: "emisora", label: "Emisora", plural: "página de emisora" },
  { id: "programacion", label: "Programación de emisora", plural: "programación de emisora" },
  { id: "emision", label: "Emisión de episodio en canal oficial", plural: "emisiones de episodios en canal oficial" },
  { id: "ficha-festival", label: "Ficha del festival", plural: "ficha de festival" },
];

export const PRESS_CIRCUITS: { id: PressCircuit; label: string; description: string }[] = [
  { id: "union-radio", label: "Unión Radio / Mundo UR", description: "Programación de La Mega, notas y entrevistas de Mundo UR; incluye la referencia preexistente sobre El Podcast Eterno." },
  { id: "venevision", label: "Venevisión", description: "Dos notas propias sobre el torneo y su transmisión." },
  { id: "televen", label: "Televen", description: "La ficha existente y tres emisiones del canal oficial Televen Tv de YouTube; las emisiones no son prensa independiente." },
  { id: "fm-center-ivc", label: "FM Center e IVC · crónicas de El Diario", description: "Siete crónicas de El Diario acreditan transmisiones del torneo por FM Center en radio e IVC en TV durante 2025. La autoría es de El Diario." },
];

export const PRESS_STAGE_LABELS: Record<PressStage, string> = {
  anuncio: "Anuncio o previa",
  resultado: "Resultado",
  retrospectiva: "Retrospectiva",
};

export const PRESS_LINKS: PressLink[] = [
  { topic: "podcast-eterno", outlet: "mundour.com", kind: "cobertura", title: "Creadores venezolanos buscan romper el récord mundial del «podcast más largo» con 40 horas ininterrumpidas de transmisión | Mundo UR - Un mundo de información - Unión Radio - Noticias de Venezuela", url: "https://mundour.com/2022/07/06/creadores-venezolanos-buscan-romper-el-record-mundial-del-podcast-mas-largo-con-40-horas-ininterrumpidas-de-transmision/", stage: "anuncio", circuit: "union-radio" },
  { topic: "podcast-eterno", outlet: "elestimulo.com", kind: "republicacion", title: "El podcast eterno: 40 horas de transmisión en vivo para romper el récord mundial", url: "https://elestimulo.com/eventos-bienmesabe/2022-07-06/el-podcast-eterno-40-horas-de-transmision-en-vivo-para-romper-el-record-mundial/", stage: "anuncio" },
  { topic: "podcast-eterno", outlet: "eldiario.com", kind: "cobertura", title: "El Podcast Eterno: el más largo del mundo", url: "https://eldiario.com/2022/07/30/podcast-eterno-mas-largo-del-mundo/", stage: "resultado" },
  { topic: "podcast-eterno", outlet: "noticiaalminuto.com", kind: "cobertura", title: "¡40 HORAS INITERRUMPIDAS! Venezuela suma nuevo Récord Guinness con «El Podcast Eterno» - Noticia al Minuto", url: "https://noticiaalminuto.com/40-horas-initerrumpidas-venezuela-suma-nuevo-record-guinness-con-el-podcast-eterno/", stage: "resultado" },
  { topic: "podcast-eterno", outlet: "maduradas.com", kind: "republicacion", title: "Falta poco para que venezolanos finalicen el “podcast eterno” con el que esperan lograr un récord Guinness con 40 horas de transmisión ininterrumpidas", url: "https://maduradas.com/faltan-pocas-horas-venezolanos-finalicen-podcast-eterno-esperan-lograr-record-guinness-40-horas-transmision-ininterrumpidas/", stage: "anuncio" },
  { topic: "podcast-eterno", outlet: "agendaculturalccsblog.wordpress.com", kind: "cobertura", title: "En busca del récord del podcast más largo – Agenda Cultural CCS", url: "https://agendaculturalccsblog.wordpress.com/2022/07/10/en-busca-del-record-del-podcast-mas-largo/", stage: "anuncio" },
  { topic: "podcast-eterno", outlet: "hispanopost.com", kind: "cobertura", title: "El podcast más largo del mundo es venezolano: \"Quisimos que viniera Guinness pero era sumamente costoso\" - HispanoPost", url: "https://hispanopost.com/el-podcast-mas-largo-del-mundo-es-venezolano-quisimos-que-viniera-guinness-pero-era-sumamente-costoso/", stage: "resultado" },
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
  { topic: "television", outlet: "televen.com", kind: "emisora", title: "Ficha de Vacílate Esto en Televen", url: "https://televen.com/vacilate-esto/", circuit: "televen" },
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
  { topic: "podcast-eterno", outlet: "elcomercio.com", kind: "republicacion", title: "Podcast venezolano rompe récord Guinness con 40 horas de transmisión - El Comercio", url: "https://www.elcomercio.com/tendencias/redes-sociales/podcast-venezolano-record-guinness-horas-transmision/", stage: "resultado", syndication: "EFE" },
  { topic: "podcast-eterno", outlet: "digital58.com.ve", kind: "cobertura", title: "Venezuela suma nuevo récord mundial con «el podcast eterno»", url: "https://digital58.com.ve/site/2022/07/31/venezuela-suma-nuevo-record-mundial-con-el-podcast-eterno/", stage: "resultado" },
  { topic: "podcast-eterno", outlet: "notitarde.com.ve", kind: "cobertura", title: "Dos venezolanos rompen el récord de hacer el podcast más largo del mundo", url: "https://www.notitarde.com.ve/espectaculos/8642/dos-venezolanos-lograron-la-hazana-de-hacer-el-podcast-mas-largo-del-mundo", stage: "resultado" },
  { topic: "podcast-eterno", outlet: "eldiario.com", kind: "cobertura", title: "Venezuela y sus récord Guinness", url: "https://eldiario.com/2023/08/27/venezuela-y-sus-record-guinness-recientes/", stage: "retrospectiva" },
  { topic: "podcast-eterno", outlet: "lajornadamaya.mx", kind: "republicacion", title: "La Jornada Maya | Internacional | Efe | Venezolanos buscan romper el récord del pódcast más largo del mundo", url: "https://www.lajornadamaya.mx/internacional/199923/venezolanos-buscan-romper-el-record-del-podcast-mas-largo-del-mundo", stage: "anuncio", syndication: "EFE" },
  { topic: "podcast-eterno", outlet: "primeraedicioncol.com", kind: "cobertura", title: "Dos venezolanos lograron el podcast más largo", url: "https://primeraedicioncol.com/dos-venezolanos-lograron-el-podcast-mas-largo/", stage: "resultado" },
  { topic: "podcast-eterno", outlet: "el-carabobeno.com", kind: "republicacion", title: "Venezolanos buscan romper el récord del pódcast más largo del mundo", url: "https://www.el-carabobeno.com/venezolanos-buscan-romper-record-podcast-mas-largo-mundo/", stage: "anuncio", syndication: "EFE" },
  { topic: "podcast-eterno", outlet: "contrapunto.com", kind: "cobertura", title: "Dos venezolanos logran la hazaña de hacer el Pódcast más largo del mundo - Contrapunto.com", url: "https://contrapunto.com/actualidad/podcast-venezolano-rompe-record-guinness-de-40-horas-transmision/", stage: "resultado" },
  { topic: "podcast-eterno", outlet: "prensaoriente.com.ve", kind: "cobertura", title: "Nuevo récord para Venezuela por el podcast más largo del mundo  | Prensa Oriente", url: "https://prensaoriente.com.ve/2022/08/01/nuevo-record-para-venezuela-por-el-podcast-mas-largo-del-mundo", stage: "resultado" },
  { topic: "podcast-eterno", outlet: "primerahora.com", kind: "republicacion", title: "Un podcast de 40 horas: el récord venezolano en honor al internet - Primera Hora", url: "https://www.primerahora.com/noticias/ciencia-tecnologia/notas/un-podcast-de-40-horas-el-record-venezolano-en-honor-al-internet/", stage: "resultado", syndication: "EFE" },
  { topic: "podcast-eterno", outlet: "laverdaddevargas.com", kind: "cobertura", title: "Podcast de 2 venezolanos rompe récord mundial - Diario La Verdad de Vargas", url: "https://laverdaddevargas.com/un-podcast-de-40-horas-de-2-venezolanos-rompe-record-mundial/", stage: "resultado" },
  { topic: "podcast-eterno", outlet: "noticias251.com", kind: "cobertura", title: "El podcast más largo del mundo - Noticias251", url: "https://noticias251.com/2022/08/01/el-podcast-mas-largo-del-mundo/", stage: "resultado" },
  { topic: "podcast-eterno", outlet: "noticias24carabobo.com", kind: "cobertura", title: "¡Increíble! Venezolanos transmiten el pódcast más largo del mundo", url: "https://noticias24carabobo.com/venezolanos-transmiten-podcast-mas-largo-del-mundo-record-guinness/", stage: "resultado" },
  { topic: "podcast-eterno", outlet: "noticia058.com", kind: "cobertura", title: "40 HORAS ININTERRUMPIDAS | Dos venezolanos rompen récord al hacer el podcast más largo del mundo", url: "https://noticia058.com/40-horas-ininterrumpidas-dos-venezolanos-rompen-record-al-hacer-el-podcast-mas-largo-del-mundo/", stage: "resultado" },
  { topic: "podcast-eterno", outlet: "soynuevaprensadigital.com", kind: "cobertura", title: "Venezolanos rompen Récord Guinness del podcast más largo - Soy Nueva Prensa Digital", url: "https://soynuevaprensadigital.com/npd/venezolanos-rompen-record-guinness-del-podcast-mas-largo/", stage: "resultado" },
  { topic: "radio-television", outlet: "mundour.com", kind: "programacion", title: "Conoce la programación de La Mega para este 2024 | Mundo UR - Un mundo de información - Unión Radio - Noticias de Venezuela", url: "https://mundour.com/2024/01/15/conoce-la-programacion-de-la-mega-para-este-2024/", circuit: "union-radio", context: "Programación de La Mega 2024 · Vacílate Esto, 19–20 h" },
  { topic: "radio-television", outlet: "mundour.com", kind: "cobertura", title: "El Torneo “Pelotica de Goma Vacílate Esto” toma Caracas con su segundo split | Mundo UR - Un mundo de información - Unión Radio - Noticias de Venezuela", url: "https://mundour.com/2024/09/25/el-torneo-pelotica-de-goma-vacilate-esto-toma-caracas-con-su-segundo-split/", circuit: "union-radio" },
  { topic: "radio-television", outlet: "mundour.com", kind: "entrevista", title: "Todo sobre el Torneo de Pelotica de Goma con Jhon Snacks | Mundo UR - Un mundo de información - Unión Radio - Noticias de Venezuela", url: "https://mundour.com/2024/02/16/todo-sobre-el-torneo-de-pelotica-de-goma-con-jhon-snacks/", circuit: "union-radio", context: "Partidazos · entrevista con JhonSnacks" },
  { topic: "radio-television", outlet: "mundour.com", kind: "entrevista", title: "Liga Profesional de Pelotica de Goma se realizará a beneficio del béisbol infantil de La Guaira | Mundo UR - Un mundo de información - Unión Radio - Noticias de Venezuela", url: "https://mundour.com/2026/08/28/liga-profesional-de-pelotica-de-goma-se-realizara-a-beneficio-del-beisbol-infantil-de-la-guaira/", circuit: "union-radio", context: "Onda · entrevista con Juan Carlos Martínez" },
  { topic: "radio-television", outlet: "mundour.com", kind: "cobertura", title: "La pelotica de goma consolida su regreso a las calles caraqueñas con la fase final de su torneo nacional - Mundo UR - Un mundo de información - Unión Radio - Noticias de Venezuela", url: "https://mundour.com/2026/09/16/la-pelotica-de-goma-consolida-su-regreso-a-las-calles-caraquenas-con-la-fase-final-de-su-torneo-nacional/", circuit: "union-radio" },
  { topic: "radio-television", outlet: "venevision.com", kind: "cobertura", title: "VV | Nota: Venevision transmitirá el primer torneo de pelotica de goma de Venezuela", url: "https://www.venevision.com/nota/venevision-transmitira-el-primer-torneo-de-pelotica-de-goma-de-venezuela", circuit: "venevision" },
  { topic: "radio-television", outlet: "venevision.com", kind: "cobertura", title: "VV | Nota: Torneo de pelotica de goma sigue en Venevision", url: "https://www.venevision.com/nota/torneo-de-pelotica-de-goma-sigue-en-venevision", circuit: "venevision" },
  { topic: "radio-television", outlet: "youtube.com", kind: "emision", title: "Vacílate Esto 22 de diciembre de 2024 - YouTube", url: "https://www.youtube.com/watch?v=h6O5jYJjqJE", circuit: "televen", channel: "Televen Tv" },
  { topic: "radio-television", outlet: "youtube.com", kind: "emision", title: "Vacílate Esto 10 de agosto de 2025 - YouTube", url: "https://www.youtube.com/watch?v=kajNxEYYIJ0", circuit: "televen", channel: "Televen Tv" },
  { topic: "radio-television", outlet: "youtube.com", kind: "emision", title: "Vacílate Esto 09 de agosto de 2026 - YouTube", url: "https://www.youtube.com/watch?v=_vw88jUPiYc", circuit: "televen", channel: "Televen Tv" },
  { topic: "radio-television", outlet: "eldiario.com", kind: "cobertura", title: "Torneo de Pelotica de Goma Vacílate Esto: los resultados de la jornada del 21 de septiembre", url: "https://eldiario.com/2025/09/21/torneo-de-pelotica-de-goma-vacilate-resultados-21-de-septiembre/", circuit: "fm-center-ivc", broadcasters: ["FM Center", "IVC"] },
  { topic: "radio-television", outlet: "eldiario.com", kind: "cobertura", title: "Torneo de Pelotica de Goma: resultados del 27 de septiembre", url: "https://eldiario.com/2025/09/27/torneo-pelotica-goma-vacilate-esto-resultados-jornada-27-de-septiembre/", circuit: "fm-center-ivc", broadcasters: ["FM Center", "IVC"] },
  { topic: "radio-television", outlet: "eldiario.com", kind: "cobertura", title: "Torneo de Pelotica de Goma Vacílate Esto: los resultados de la jornada del 20 de septiembre", url: "https://eldiario.com/2025/09/20/torneo-de-pelotica-de-goma-vacilate-resultados-20-de-septiembre/", circuit: "fm-center-ivc", broadcasters: ["FM Center", "IVC"] },
  { topic: "radio-television", outlet: "eldiario.com", kind: "cobertura", title: "Torneo de Pelotica: los resultados del 28 de septiembre", url: "https://eldiario.com/2025/09/28/torneo-pelotica-de-goma-resultados-jornada-28-de-septiembre/", circuit: "fm-center-ivc", broadcasters: ["FM Center", "IVC"] },
  { topic: "radio-television", outlet: "eldiario.com", kind: "cobertura", title: "Torneo de Pelotica de Goma Vacílate Esto: los resultados de la jornada del 4 de octubre", url: "https://eldiario.com/2025/10/04/torneo-de-pelotica-de-goma-vacilate-resultados-4-de-octubre/", circuit: "fm-center-ivc", broadcasters: ["FM Center", "IVC"] },
  { topic: "radio-television", outlet: "eldiario.com", kind: "cobertura", title: "Torneo Pelotica de Goma Vacílate Esto: los mejores momentos de la segunda jornada", url: "https://eldiario.com/2025/09/14/torneo-pelotica-de-goma-vacilate-momentos-segunda-jornada-caracas/", circuit: "fm-center-ivc", broadcasters: ["FM Center", "IVC"] },
  { topic: "radio-television", outlet: "eldiario.com", kind: "cobertura", title: "Torneo de Pelotica de Goma Vacílate Esto: los resultados de la jornada del 5 de octubre", url: "https://eldiario.com/2025/10/05/torneo-de-pelotica-de-goma-vacilate-resultados-5-de-octubre/", circuit: "fm-center-ivc", broadcasters: ["FM Center", "IVC"] },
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
  const hay = fold(`${link.title} ${link.outlet} ${link.channel ?? ""} ${link.context ?? ""} ${link.broadcasters?.join(" ") ?? ""} ${link.url}`);
  return terms.every((t) => hay.includes(t));
};
