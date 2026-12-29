// Copia de los artículos fijos que muestra el listado público /blog
// (src/pages/blog/BlogIndex.tsx y los cuentos de src/data/venezolanidad.ts).
// Las funciones no pueden importar src/, así que tests/blogRss.test.ts falla
// si esta copia deja de coincidir con el listado.
export type StaticPost = { slug: string; title: string; description: string; date: string; requiresSitePublish?: boolean };

export const STATIC_POSTS: StaticPost[] = [
  {
    "slug": "independencia-familia-bolivar-maria-antonia",
    "title": "¿Cómo se discutía la Independencia en la familia de Bolívar?",
    "description": "María Antonia Bolívar era monárquica, salió obligada del país y volvió después de Carabobo. Lo contó Inés Quintero en El Podcast Eterno.",
    "date": "2026-12-19"
  },
  {
    "slug": "cuando-empieza-la-navidad-en-tu-casa",
    "title": "¿Cuándo empieza la Navidad en tu casa?",
    "description": "La noche del 24 en Venezuela, la mañana del 25 en Estados Unidos y el roscón de Reyes en España: una cosa es el calendario y otra el ritual de cada casa.",
    "date": "2026-12-19"
  },
  {
    "slug": "la-pandemia-nos-volvio-tiktokeros",
    "title": "¿La pandemia nos volvió tiktokeros?",
    "description": "En 2020 salió una teoría sobre TikTok y el encierro. El mismo episodio daba otras explicaciones, y en 2025 la conversación siguió con Instagram.",
    "date": "2026-12-19"
  },
  {
    "slug": "podcast-en-la-cumbre-pico-bolivar-cronica",
    "title": "Podcast en la Cumbre llegó al Pico Bolívar: crónica de la ruta",
    "description": "La carretera hasta Mérida, el conversatorio en la ULA, Los Nevados, el Refugio Albornoz y la cumbre del 21 de noviembre de 2026.",
    "date": "2026-12-01"
  },
  {
    "slug": "pico-bolivar-en-vivo-numeros-lives",
    "title": "La subida al Pico Bolívar en vivo: los números de los lives",
    "description": "Nueve días en vivo, 28 lives y más de 384 mil visualizaciones en TikTok: así se siguió la ruta al Pico Bolívar.",
    "date": "2026-12-01"
  },
  {
    "slug": "los-nevados-merida-historias",
    "title": "Los Nevados, Mérida: las historias del pueblo camino al Pico Bolívar",
    "description": "La carretera de 59 km, el Camino Real entre Andes y Llanos, los hombres de hielo, el abasto del pueblo y los frailejones.",
    "date": "2026-12-01"
  },
  {
    "slug": "lo-que-contamos-noviembre-2026",
    "title": "Lo que contamos en noviembre: del Akaatompo al marqués de Barinas",
    "description": "Las historias de Venezuela que más se vieron en noviembre de 2026: el Akaatompo, el marqués de Barinas, las frutas del país, el Bloque 8 y el episodio 208.",
    "date": "2026-12-01"
  },
  {
    "slug": "numeros-vacilate-esto-2026",
    "title": "Los números de Vacílate Esto en 2026: 55M de impresiones y 1,86M de seguidores",
    "description": "El balance de enero a noviembre de 2026 según Metricool: impresiones, interacciones y comunidad red por red, con el detalle de septiembre y noviembre.",
    "date": "2026-10-02"
  },
  {
    "slug": "fiap-2026-4-soles-de-bronce",
    "title": "FIAP 2026: qué es el festival y los 4 Soles de Bronce de Vacílate Esto",
    "description": "Qué es FIAP, por qué importa en Iberoamérica y cómo los 5 finalistas de Vacílate Esto se convirtieron en 4 Soles de Bronce en 2026.",
    "date": "2026-10-02"
  },
  {
    "slug": "fali-frustracion-latencia-inutil",
    "title": "FALI: la frustración por la espera de la inteligencia artificial",
    "description": "Vacílate Esto lanza el concepto FALI: frustración atencional por latencia inútil. Qué le pasa a tu atención y a tus ideas mientras la IA te hace esperar.",
    "date": "2026-09-24"
  },
  {
    "slug": "que-es-pelotica-de-goma",
    "title": "Qué es Pelotica de Goma: historia, equipos y formato de la liga",
    "description": "Pelotica de Goma es el podcast y la liga de béisbol callejero de Vacílate Esto. Descubre su historia, los 8 equipos y cómo se juega cada split.",
    "date": "2026-09-14"
  },
  {
    "slug": "pelotica-de-goma-split-4",
    "title": "Pelotica de Goma 4to Split: 35 juegos en septiembre por La Guaira",
    "description": "Fechas, sedes, formato del Final Four y los 8 equipos del 4to Split de la Liga Pelotica de Goma Vacílate Esto.",
    "date": "2026-08-21"
  },
  {
    "slug": "tio-simon-frases-tributo",
    "title": "Tío Simón Díaz: frases, tributo y por qué sigue siendo el alma de Venezuela",
    "description": "Las mejores frases, canciones y el tributo del episodio 200 al hombre que tradujo el llano al mundo entero.",
    "date": "2026-05-20"
  },
  {
    "slug": "mejor-perro-caliente-caracas",
    "title": "Los mejores perros calientes de Caracas: la ruta definitiva 2026",
    "description": "Anatomía del perro caraqueño, los mejores perreros y las reglas no escritas del ritual nocturno más sagrado de la ciudad.",
    "date": "2026-04-24"
  },
  {
    "slug": "que-es-la-llaneridad",
    "title": "Qué es la llaneridad: el código del llanero venezolano",
    "description": "El ADN, los códigos de honor y las costumbres del llanero. Una guía cultural para entender la raíz de Venezuela.",
    "date": "2026-04-10"
  },
  {
    "slug": "marcas-venezolanas-nostalgicas",
    "title": "Marcas venezolanas que viven en tus recuerdos",
    "description": "Savoy, Polar, Pampero, Toddy, Cocosette y todas las marcas que se volvieron parte de la identidad nacional.",
    "date": "2026-03-28"
  },
  {
    "slug": "mejores-podcasts-venezolanos-2026",
    "title": "Los mejores podcasts venezolanos para escuchar en 2026",
    "description": "Top 15 podcasts hechos en Venezuela por categoría: humor, cultura, deporte, política y marketing.",
    "date": "2026-04-26"
  },
  {
    "slug": "como-subir-roraima-guia-completa",
    "title": "Cómo subir el Monte Roraima: guía completa 2026",
    "description": "Días, dificultad, costo, qué llevar y operadores. La guía definitiva al tepuy más famoso de Venezuela.",
    "date": "2026-04-26"
  },
  {
    "slug": "como-subir-pico-naiguata",
    "title": "Cómo subir el Pico Naiguatá, el techo de Caracas",
    "description": "Rutas, dificultad, permisos Inparques y qué esperar de los 2.765 metros de la Cordillera de la Costa.",
    "date": "2026-04-26"
  },
  {
    "slug": "leyendas-urbanas-venezuela",
    "title": "10 leyendas urbanas de Venezuela que dan escalofríos",
    "description": "La Sayona, El Silbón, La Llorona del Catatumbo y todos los mitos que marcaron tu infancia venezolana.",
    "date": "2026-04-26"
  },
  {
    "slug": "historia-de-la-arepa",
    "title": "Historia de la arepa y las mejores areperas de Caracas",
    "description": "De los timoto-cuicas al Wynwood: el origen de la arepa y dónde te la comes mejor en Caracas.",
    "date": "2026-04-26"
  },
  {
    "slug": "donde-ver-mundial-2026-desde-venezuela",
    "title": "Dónde ver el Mundial 2026 desde Venezuela",
    "description": "Canales, apps de streaming, horarios de la Vinotinto y paquetes para viajar a México, USA y Canadá.",
    "date": "2026-04-26"
  },
  {
    "slug": "podcast-mas-largo-historia",
    "title": "El podcast más largo de la historia: top 5 maratones del mundo",
    "description": "Récords de podcasts maratón en el mundo, con el caso del Podcast Eterno de Vacílate Esto (40 horas).",
    "date": "2026-04-26"
  },
  {
    "slug": "ruta-del-ramen-caracas",
    "title": "Ruta del ramen en Caracas: los 10 mejores spots",
    "description": "El mapa definitivo del ramen caraqueño, reseñado por JuanSofa y JhonSnacks. De Las Mercedes a La Castellana.",
    "date": "2026-04-26"
  },
  {
    "slug": "rutas-de-senderismo-en-caracas-comparadas",
    "title": "Rutas de senderismo en Caracas, comparadas: de Sabas Nieves al Naiguatá",
    "description": "Cinco maneras de subir al Waraira Repano puestas una al lado de la otra, con lo que nos tocó a nosotros en la travesía al Naiguatá.",
    "date": "2026-12-29",
    "requiresSitePublish": true
  },
  {
    "slug": "cuanto-cuesta-subir-el-roraima",
    "title": "¿Cuánto cuesta subir el Roraima? Precios de operadores, con fuente y fecha",
    "description": "Dos operadores publican tarifas en USD por persona y un tercero usa «$» sin aclarar moneda. Comparamos alcance, extras y qué preguntar antes de pagar.",
    "date": "2026-12-29",
    "requiresSitePublish": true
  },
  {
    "slug": "cuanto-cuesta-subir-el-pico-bolivar",
    "title": "¿Cuánto cuesta subir el Pico Bolívar? Lo que tiene precio publicado y lo que hay que preguntar",
    "description": "El teleférico tiene tarifa pública. La expedición a la cumbre se cotiza: los operadores que revisamos no publican precio. Aquí está qué dice cada fuente.",
    "date": "2026-12-29",
    "requiresSitePublish": true
  },
  {
    "slug": "leyendas-venezolanas-mas-aterradoras",
    "title": "Las 15 leyendas venezolanas más aterradoras que hemos contado",
    "description": "Del Silbón a la neblina del páramo: quince leyendas que hemos echado en Cuentos, con su lugar y su video, y lo que sí está documentado.",
    "date": "2026-12-29",
    "requiresSitePublish": true
  },
  {
    "slug": "comerciales-venezolanos-que-marcaron-nuestra-infancia",
    "title": "Comerciales venezolanos que marcaron nuestra infancia (y por qué no se nos olvidan)",
    "description": "Pusimos a competir 32 comerciales venezolanos y ganó uno de cauchos. Esto fue lo que aprendimos de por qué se quedaron con nosotros.",
    "date": "2026-12-29",
    "requiresSitePublish": true
  },
  {
    "slug": "marcas-venezolanas-que-desaparecieron",
    "title": "Marcas venezolanas que desaparecieron: cuáles se fueron de verdad y cuáles solo cambiaron",
    "description": "Muchas marcas que damos por desaparecidas cambiaron de nombre o dejaron de anunciarse. Revisamos casos con fuente y separamos la nostalgia del hecho.",
    "date": "2026-12-29",
    "requiresSitePublish": true
  },
  {
    "slug": "donde-comer-ramen-en-caracas-segun-tu-gusto",
    "title": "Dónde comer ramen en Caracas según lo que te gusta",
    "description": "Tonkotsu, shoyu, miso, sabor criollo o cadena con picante: a dónde ir según tu antojo, con lo que dijimos en cada episodio de la Ruta del Ramen.",
    "date": "2026-12-29",
    "requiresSitePublish": true
  },
  {
    "slug": "lugares-mas-impresionantes-de-venezuela",
    "title": "Los lugares más impresionantes de Venezuela, con historias de expediciones",
    "description": "Ocho lugares de Venezuela y las historias de quienes llegaron hasta ellos: las nuestras en las cumbres y las de invitados que pasaron años en la selva.",
    "date": "2026-12-29",
    "requiresSitePublish": true
  }
];
