/**
 * Posicionamiento público de Vacílate Esto (20/12/2026). Módulo sin dependencias:
 * lo leen las páginas, los metadatos y el generador de HTML estático.
 */
export const BRAND_TITLE = "Vacílate Esto | Entretenimiento y cultura desde Venezuela";
export const BRAND_TAGLINE = "Entretenimiento y cultura desde Venezuela";
export const BRAND_SHORT =
  "Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela desde 2020. Juan y Jhon cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías.";
export const BRAND_LONG =
  "Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela, creada en Caracas en 2020 por Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks) y producida por El Patio Content Studio. Dos adultos curiosos que cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías. El podcast es uno de sus formatos, junto a cuentos, documentales, deportes y experiencias como Podcast en la Cumbre, la Ruta del Ramen y Pelotica de Goma.";
export const BRAND_KEYWORDS =
  "vacilate esto, entretenimiento, cultura, historias de venezuela y del mundo, marketing, cultura pop, podcast venezolano, cuentos, documentales, biblioteca de vacilate esto, juansofa, jhonsnacks";
/** Formatos de la marca: el podcast es uno más. */
export const BRAND_FORMATS = ["Podcast", "Cuentos", "Documentales", "Deportes", "Experiencias"] as const;
/** Única cifra de comunidad que se publica: con fecha y fuente. */
export const COMMUNITY_FIGURE = { value: "1,86 millones", label: "seguidores en TikTok, Instagram, Facebook, YouTube y Threads", source: "Metricool", asOf: "30 de noviembre de 2026" } as const;

/**
 * Las dos métricas de impresiones (ene–nov 2026). Miden cosas distintas:
 * se publican siempre con su definición y nunca se suman ni se mezclan.
 */
export const IMPRESSION_METRICS = {
  byAccounts: {
    value: "54,98 millones",
    short: "54,98M",
    name: "Impresiones por cuentas",
    definition:
      "Total de impresiones de las cuentas de Instagram, Facebook, TikTok, YouTube y Threads de Vacílate Esto, tal como lo entrega el informe de cuentas de Metricool.",
    source: "Informe de cuentas de Metricool, 1 de enero al 30 de noviembre de 2026",
  },
  byPosts: {
    value: "21,56 millones",
    short: "21,56M",
    name: "Impresiones por publicaciones",
    definition:
      "Suma de las impresiones que Metricool reporta publicación por publicación, según su fecha de publicación. Solo Instagram y Facebook reportan impresiones por publicación; TikTok y YouTube aportan vistas, que se cuentan aparte.",
    source: "Publicaciones en Metricool con fecha del 1 de enero al 30 de noviembre de 2026",
  },
} as const;
