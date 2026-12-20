/**
 * Fichas de la Biblioteca de Vacílate Esto: páginas individuales clasificadas por tema (area)
 * y, aparte, por ámbito geográfico (scope: Venezuela o el mundo).
 * El texto editorial vive aquí; los fragmentos literales (video, fecha, segundo y texto) los
 * genera scripts/seo/build-ficha-fragments.mjs en fichaFragments.json y no se editan a mano.
 * Cada ficha cuenta lo que se dijo en el programa y lo atribuye al programa: no añade datos
 * de otras fuentes. Módulo sin dependencias de React.
 */
import fragments from "./fichaFragments.json";

/** Tema de la ficha. El ámbito geográfico (scope) se clasifica aparte. */
export type AreaSlug = "historias-y-personajes" | "tradiciones-y-expresiones" | "marketing" | "cultura-pop" | "gastronomia" | "viajes" | "deportes";
export type ScopeSlug = "venezuela" | "mundo";
export interface FichaFragment { kind: "episodio" | "short"; id: string; title: string; date: string; block: number; t: number; x: string }
export interface FichaLink { label: string; href: string }
export interface Ficha {
  slug: string;
  area: AreaSlug;
  /** Ámbito geográfico del asunto, independiente del tema. */
  scope: ScopeSlug;
  /** Tipo de ficha dentro del área: Personaje, Tradición, Marca... */
  kind: string;
  title: string;
  question: string;
  /** Respuesta corta y útil a la pregunta. */
  answer: string;
  /** Entrada: por dónde empezó el tema en el programa. */
  entry: string;
  explanation: string[];
  /** Lo que pasó en la mesa, contado por Juan y Jhon. */
  anecdote: string;
  /** Aviso de transparencia cuando hay relación comercial con la marca. */
  disclosure?: string;
  related: FichaLink[];
  fragments: FichaFragment[];
}
export interface Area { slug: AreaSlug; name: string; summary: string }

export const FICHAS_PATH = "/biblioteca";
export const fichaPath = (slug: string) => `${FICHAS_PATH}/${slug}`;
export const FICHA_NOTE =
  "Esta ficha cuenta lo que se dijo en Vacílate Esto. Las cifras y versiones son las del video; los fragmentos son extractos literales de la transcripción automática, que puede tener errores y no indica quién habla. El minuto del enlace es aproximado.";

export const AREAS: Area[] = [
  { slug: "historias-y-personajes", name: "Historias y personajes", summary: "Personajes y acontecimientos de Venezuela, y cuentos de otros países: inventos, experimentos, leyes y leyendas." },
  { slug: "gastronomia", name: "Gastronomía", summary: "De dónde vienen los platos: recetas venezolanas y comidas de otros países con una historia detrás." },
  { slug: "viajes", name: "Viajes", summary: "Lugares de Venezuela y del mundo, y lo que pasa cuando uno sale de casa." },
  { slug: "deportes", name: "Deportes", summary: "Hazañas, apodos y cuentos de cancha: baloncesto y béisbol en Venezuela, fútbol en el mundo." },
  { slug: "marketing", name: "Marketing y marcas", summary: "Casos de publicidad y comunicación de fuera de Venezuela, y dos marcas emblemáticas del país." },
  { slug: "cultura-pop", name: "Cultura pop global", summary: "Películas, series, videojuegos y creadores que todo el mundo comenta." },
  { slug: "tradiciones-y-expresiones", name: "Tradiciones y expresiones", summary: "Fiestas, costumbres y palabras venezolanas, con el cuento de dónde salen." },
];
export interface Scope { slug: ScopeSlug; name: string }
export const SCOPES: Scope[] = [{ slug: "venezuela", name: "Venezuela" }, { slug: "mundo", name: "El mundo" }];
export const scopeName = (slug: ScopeSlug) => SCOPES.find((x) => x.slug === slug)!.name;
/** Etiqueta de una ficha: su tipo y su ámbito, sin repetir el ámbito cuando el tipo ya lo nombra. */
export const fichaLabel = (f: Pick<Ficha, "kind" | "scope">) => (/mundo|venezolana/i.test(f.kind) ? f.kind : `${f.kind} · ${scopeName(f.scope)}`);

const ficha = (slug: string, label: string): FichaLink => ({ label, href: fichaPath(slug) });
const coleccion = (slug: string, label: string): FichaLink => ({ label: `Colección: ${label}`, href: `/biblioteca/${slug}` });
const tema = (slug: string, label: string): FichaLink => ({ label: `Tema: ${label}`, href: `/temas/${slug}` });
const episodio = (id: string, label: string): FichaLink => ({ label: `Episodio: ${label}`, href: `/episodios/${id}` });
const cuento = (id: string, label: string): FichaLink => ({ label: `Cuento en YouTube: ${label}`, href: `https://www.youtube.com/watch?v=${id}` });
const blog = (slug: string, label: string): FichaLink => ({ label, href: `/blog/${slug}` });

type Draft = Omit<Ficha, "fragments">;
const DRAFTS: Draft[] = [
  // ───────── Venezuela · personajes ─────────
  {
    slug: "jose-gregorio-hernandez", area: "historias-y-personajes", scope: "venezuela", kind: "Personaje",
    title: "José Gregorio Hernández: el médico antes que el santo",
    question: "¿Quién fue José Gregorio Hernández como médico?",
    answer:
      "Un médico y profesor. Según lo contamos en dos Cuentos, fue el estudiante más sobresaliente de su universidad, estudió microscopía y bacteriología en París con una beca, dio clases por casi 30 años y fundó la cátedra de anatomía patológica de la Universidad Central de Venezuela.",
    entry:
      "El Cuento arranca con un dato que nos tomó por sorpresa: a los 13 años José Gregorio quería ser abogado, y fue su papá quien lo mandó a estudiar Medicina. Muchos escritores coinciden en esa versión, según lo que leímos para grabarlo.",
    explanation: [
      "Lo grabamos por los 160 años de su natalicio. Queríamos hablar del médico: del que, según el relato, más sabía de medicina en el país en su momento, y del profesor que formó a cientos de colegas.",
      "En otro Cuento revisamos su muerte. La historia que más se repite dice que lo atropelló el único carro que había en Caracas. Lo que encontramos va por otro lado: para ese momento había 900 carros registrados en la ciudad y el que lo golpeó era de uso oficial del gobierno. El doctor había ido a comprar medicinas a una farmacia de La Pastora, cruzó por delante de un tranvía detenido y no vio el carro que venía del otro lado. Lo manejaba un mecánico que lo llevaba a su taller.",
    ],
    anecdote:
      "Cuando salió lo del carro, uno de nosotros se negó a creerlo y pidió que la noticia no llegara al grupo de WhatsApp de las señoras de El Cafetal. Contamos que el carro volvió a la flota oficial y después se le perdió el rastro. Nuestra apuesta es que anda en una chivera.",
    related: [ficha("francisco-de-miranda", "Francisco de Miranda fuera del campo de batalla"), coleccion("personajes", "Personajes"), tema("caracas-y-sus-lugares", "Caracas y sus lugares")],
  },
  {
    slug: "francisco-de-miranda", area: "historias-y-personajes", scope: "venezuela", kind: "Personaje",
    title: "Francisco de Miranda fuera del campo de batalla",
    question: "¿Qué hizo Francisco de Miranda además de pelear guerras?",
    answer:
      "Estudió de todo y viajó muchísimo. En varios Cuentos repasamos su formación (humanidades, historia sagrada y profana, medicina, física, religión, geografía, aritmética, lógica y metafísica), sus viajes por Europa y América y su trato con figuras como George Washington, Napoleón Bonaparte y Catalina la Grande.",
    entry:
      "Le hemos dedicado varios Cuentos a Miranda y en todos pasa lo mismo: empezamos por el general y terminamos hablando del viajero que documentaba cada recorrido y se traía un recuerdo de cada lugar.",
    explanation: [
      "En uno contamos lo que estudió y agregamos, con la advertencia de que no está corroborado, que se decía que practicaba la alquimia y guardaba libros prohibidos para su época. En otro lo comparamos con un influencer de hoy: recorrió Europa y América, estuvo en la Revolución Francesa y en la independencia de Estados Unidos, su nombre está en el Arco del Triunfo y fundó la Logia Lautaro, que describimos como un club de pensadores con ideas republicanas.",
      "También contamos la historia de una británica nacida en 1795 que quería estudiar Medicina cuando a las mujeres no se les permitía. Según el Cuento, Miranda fue una de las personas que ayudó a que entrara a la Universidad de Edimburgo vestida de hombre, con el nombre de James Miranda Barry.",
      "Sobre su vida íntima circulan versiones que los historiadores discuten. En el Cuento donde tocamos una de ellas lo dijimos así: no está confirmado.",
    ],
    anecdote:
      "En la mesa uno se declaró mirandino y el otro le pidió a Netflix que dejara los refritos y contara esta vida, que da para veinte temporadas. También nos imaginamos un storytime de Miranda: «Acompáñame a tener una reunión hoy con Bolívar».",
    related: [ficha("jose-gregorio-hernandez", "José Gregorio Hernández: el médico antes que el santo"), ficha("batalla-de-las-queseras-del-medio", "Las Queseras del Medio y el «vuelvan caras»"), coleccion("historia-de-venezuela", "Historia de Venezuela")],
  },
  // ───────── Venezuela · acontecimientos ─────────
  {
    slug: "terremoto-de-caracas-1967", area: "historias-y-personajes", scope: "venezuela", kind: "Acontecimiento histórico",
    title: "El terremoto de Caracas de 1967",
    question: "¿Qué pasó en el terremoto de Caracas de 1967?",
    answer:
      "El 29 de julio de 1967, a las 8:05 de la noche, un sismo de 35 segundos sacudió la capital, según lo contamos en el Cuento «La noche que Caracas tembló». Edificios que entonces eran modernos sufrieron daños graves, y de ahí salieron el impulso a la investigación sismológica y normas más estrictas para construir.",
    entry: "Caracas cumplía 400 años justo en esos días. Por eso en el Cuento hablamos de una lección de humildad que duró 35 segundos.",
    explanation: [
      "La explicación que damos es geológica: la ciudad está sobre un valle de tierra blanda atravesado por la falla de San Sebastián, donde se encuentran la placa del Caribe y la suramericana. Cuando la falla soltó energía, ese suelo blando amplificó el movimiento.",
      "Lo que vino después es la parte que más nos interesa. Contamos que en Venezuela se impulsó el estudio de los sismos, se creó un organismo que monitorea los movimientos en todo el país y se fijaron normas estrictas para levantar edificios en la ciudad.",
    ],
    anecdote:
      "Uno de nosotros dijo que 35 segundos suenan a poco y que esa noche debieron sentirse como una eternidad. Cerramos con preguntas para quien nos ve: ¿conoces el plan de emergencia sísmica de tu edificio?, ¿sabes qué hacer si tiembla? Queríamos hablar de estar preparado.",
    related: [ficha("batalla-de-las-queseras-del-medio", "Las Queseras del Medio y el «vuelvan caras»"), coleccion("historia-de-venezuela", "Historia de Venezuela"), tema("caracas-y-sus-lugares", "Caracas y sus lugares")],
  },
  {
    slug: "batalla-de-las-queseras-del-medio", area: "historias-y-personajes", scope: "venezuela", kind: "Acontecimiento histórico",
    title: "Las Queseras del Medio y el «vuelvan caras»",
    question: "¿Qué pasó en la batalla de Las Queseras del Medio?",
    answer:
      "Según el Cuento, durante la guerra de Independencia Bolívar mandó a José Antonio Páez contra Pablo Morillo. Páez salió con 153 lanceros, Morillo le envió mil jinetes y Páez huyó de la persecución hasta el punto en que dio la orden de «vuelvan caras». El relato habla de 450 bajas realistas y dos entre los lanceros.",
    entry: "Empezamos el Cuento con una opinión: Páez no tiene el reconocimiento que merece.",
    explanation: [
      "Las cifras son las que decimos en el video: 150 lanceros en la primera mención, 153 «para ser exactos», frente a mil jinetes. El resultado, tal como lo contamos, fue de 450 pérdidas del lado de Morillo y dos del lado de Páez.",
      "Cuando en la mesa se preguntó cómo se logra algo así, la respuesta fue que los lanceros de Páez tenían fama de ser un grupo temible. Es un Cuento de un minuto, hecho para abrir la curiosidad; el detalle militar está en los libros de historia.",
    ],
    anecdote: "La primera reacción fue un chiste inevitable: «¿Páez, el prócer o el técnico de fútbol?». La respuesta fue «ambos», y seguimos con el prócer.",
    related: [ficha("fiestas-de-elorza", "Las fiestas de Elorza"), blog("que-es-la-llaneridad", "Qué es la llaneridad"), coleccion("historia-de-venezuela", "Historia de Venezuela")],
  },
  // ───────── Venezuela · tradiciones ─────────
  {
    slug: "fiestas-de-elorza", area: "tradiciones-y-expresiones", scope: "venezuela", kind: "Tradición",
    title: "Las fiestas de Elorza",
    question: "¿Por qué son tan importantes las fiestas de Elorza?",
    answer:
      "Elorza lleva ese nombre desde 1866 en honor al coronel José Andrés Elorza, un prócer independentista que luchó con Páez, según lo conversamos en los episodios sobre la llaneridad. Sus fiestas se volvieron un punto de encuentro del llano y, como nos contó Luis Silva, crecieron cuando Jorge Guerrero invitó a sus amigos cantantes a celebrarlas.",
    entry: "Cuando grabamos sobre la llaneridad nos hicimos la pregunta directa: habiendo tantos pueblos en el llano, ¿por qué Elorza pesa tanto?",
    explanation: [
      "Para responder nos fuimos a los lanceros de Páez. En la conversación ligamos el nombre del pueblo con esa identidad de gente guerrera y, como diría un caraqueño, echada para adelante. También recordamos que Páez fue el primer presidente de Venezuela y que eso le dio al llano un lugar en la identidad de todo el país.",
      "Luis Silva lo explicó con una comparación: así como se habla de Margarita, de Los Roques o de la Gran Sabana, Elorza se volvió un epicentro. Según su relato, la fiesta trascendió gracias a Jorge Guerrero, y lo que empezó como una invitación a colegas terminó en costumbre del pueblo.",
    ],
    anecdote: "Nos quedó la manera en que Luis Silva contó el comienzo: un día, o una noche, a Jorge Guerrero se le ocurrió celebrar la fiesta y llamó a sus amigos cantantes.",
    related: [episodio("mlVzj7OIZtA", "Llaneridad pura"), episodio("ZlP8pC6wCYA", "Llaneridad, parte 2"), blog("que-es-la-llaneridad", "Qué es la llaneridad"), coleccion("identidad-y-cultura", "Identidad y cultura")],
  },
  {
    slug: "visita-a-los-siete-templos", area: "tradiciones-y-expresiones", scope: "venezuela", kind: "Tradición",
    title: "La visita a los siete templos en Caracas",
    question: "¿Qué es la visita a los siete templos?",
    answer:
      "Es una tradición de Semana Santa ligada a la religión católica: recorrer siete iglesias. Nosotros la hicimos un Jueves Santo en moto por Caracas y la contamos desde la historia y las anécdotas de cada templo, para cualquier persona, sea cual sea su religión.",
    entry: "Grabamos el episodio en moto, con la ciudad casi vacía y el guion en el celular.",
    explanation: [
      "La primera parada fue la iglesia de San Francisco. Contamos que su construcción comenzó en 1575 y tardó 16 años, y que frente a ella Simón Bolívar recibió el título de Libertador el 14 de octubre de 1813, al terminar la Campaña Admirable. También mencionamos los túneles y bóvedas que, según muchas fuentes, hay bajo la iglesia, con la aclaratoria de que no es un dato corroborado.",
      "En la basílica de Santa Teresa todavía se veía el morado del Nazareno, que había sido el día anterior. Ahí recordamos que seis años antes grabamos en esa misma calle el documental «Morado», sobre la relación de Santa Teresa con Caracas.",
    ],
    anecdote:
      "La idea salió de un fastidio: estábamos cansados de grabar sentados en el escritorio y decidimos salir a la calle. En el camino nos sorprendió ver la avenida Libertador, que normalmente está congestionada, completamente libre.",
    related: [episodio("sWP9ZNbAwzI", "Recorrido de los siete templos"), cuento("UW7ZM-6mTJs", "Códigos culturales de Semana Santa en Venezuela"), cuento("FN6c7DauQNI", "Domingo de resurrección en Venezuela"), coleccion("identidad-y-cultura", "Identidad y cultura")],
  },
  // ───────── Venezuela · expresiones ─────────
  {
    slug: "chevere", area: "tradiciones-y-expresiones", scope: "venezuela", kind: "Expresión venezolana",
    title: "De dónde viene la palabra «chévere»",
    question: "¿Cuál es el origen de la palabra «chévere»?",
    answer:
      "Según el Cuento, viene de África: de una palabra de una lengua de Nigeria que se usaba para decir que algo era valiente, elegante, con estilo. Cruzó el Atlántico en los barcos que traían esclavos, se metió en la cultura popular de Cuba y llegó a Venezuela con la música.",
    entry: "Para nosotros es la palabra más fina que tenemos en Venezuela, y resultó que su historia empieza en otro continente.",
    explanation: [
      "La teoría con más fuerza, según lo que contamos, es la musical: el mambo, el son, el son montuno, la guaracha y el guaguancó la pusieron a sonar en las fiestas venezolanas allá por los años cuarenta y cincuenta. Sonó tan bien que la adoptamos y le dimos nuestro acento.",
      "La presentamos como una teoría. Nos gusta porque en una sola palabra cabe la mezcla de la que estamos hechos: raíz africana y sabor caribeño.",
    ],
    anecdote: "La reacción en la mesa fue de incredulidad: chévere es más venezolano que la arepa, ¿y ahora resulta que «pana» viene de Noruega? Al final pedimos un documental para esta historia.",
    related: [ficha("echarse-los-palos", "«Echarse los palos»: dos versiones de un mismo trago"), cuento("7p_yWt1N8ws", "La palabra «ahorita»"), coleccion("identidad-y-cultura", "Identidad y cultura")],
  },
  {
    slug: "echarse-los-palos", area: "tradiciones-y-expresiones", scope: "venezuela", kind: "Expresión venezolana",
    title: "«Echarse los palos»: dos versiones de un mismo trago",
    question: "¿De dónde viene la expresión «echarse los palos»?",
    answer:
      "En Vacílate Esto la hemos contado de dos maneras. Una versión la lleva a las bodegas viejas, donde el bodeguero anotaba cada trago fiado con una raya de tiza, un palo, en una tabla. La otra la ubica en las haciendas de la colonia, donde a los esclavos se les pagaba con palos que cambiaban en la bodega de la misma hacienda.",
    entry: "Dos Cuentos, dos orígenes distintos. Los dejamos juntos porque así circulan estas historias: con más de una versión.",
    explanation: [
      "En la versión de la bodega, cada palo en la tabla era un trago fiado y así se le sacaba la cuenta al cliente. Decir «vamos a echarnos los palos» era ir a tomarse el trago y dejar la raya, es decir, la deuda.",
      "En la versión de la hacienda, los palos eran la forma de pago y se cambiaban por un palo de ron o de miche. La contamos junto a otra expresión, «dar la cola», que según varios historiadores citados en el Cuento nació en la Independencia, cuando los soldados pedían ir en la parte de atrás del caballo de sus superiores para descansar.",
      "Ninguna de las dos versiones viene con documento en la mano. Son explicaciones populares, y así las contamos.",
    ],
    anecdote: "En el Cuento de la bodega salió un recuerdo familiar: en el abasto del papá de uno de nosotros la regla era «hoy no se fía, mañana sí».",
    related: [ficha("chevere", "De dónde viene la palabra «chévere»"), cuento("jQ-zzWXk2fs", "Origen de la expresión «chiripa»"), coleccion("identidad-y-cultura", "Identidad y cultura")],
  },
  // ───────── Venezuela · marcas ─────────
  {
    slug: "harina-pan", area: "marketing", scope: "venezuela", kind: "Marca emblemática",
    title: "Harina P.A.N.: la mujer del empaque y el significado del nombre",
    question: "¿Quién es la mujer del empaque de Harina P.A.N.?",
    answer:
      "Según el Cuento, el diseñador del empaque se inspiró en Carmen Miranda, una actriz de nacionalidad portuguesa que hizo su carrera en Brasil y fue muy famosa en toda Latinoamérica.",
    entry: "Arrancamos con la pregunta que más discusión arma: ¿la mujer de la harina es venezolana?",
    explanation: [
      "Contamos que Carmen Miranda usaba muchas veces una pañoleta en la cabeza y que el dibujo la retrató así. Sobre los puntos rojos y blancos dimos otra versión: que en Polar había toneladas de pañoletas con ese diseño, las repartieron por todo el país y el personaje terminó adoptándolas. Es un relato de marca y lo contamos como nos llegó.",
      "En otro Cuento nos preguntamos qué significa P.A.N. y cada uno dio su versión personal, sin revelar la sigla. Para uno significa arepa; el otro, que se declara poeta, propuso «Para amarnos nosotros».",
    ],
    anecdote: "El Cuento terminó con una conclusión que hubo que repetir en la mesa: los portugueses y los venezolanos estamos más ligados de lo que creemos.",
    disclosure: "Harina P.A.N. ha patrocinado proyectos de Vacílate Esto, entre ellos Podcast en la Cumbre.",
    related: [ficha("el-comercial-de-toddy-y-la-nina", "El comercial de Toddy y la niña del fondo"), blog("historia-de-la-arepa", "Historia de la arepa"), blog("marcas-venezolanas-nostalgicas", "Marcas venezolanas nostálgicas"), coleccion("publicidad-y-marcas", "Publicidad y marcas")],
  },
  {
    slug: "el-comercial-de-toddy-y-la-nina", area: "marketing", scope: "venezuela", kind: "Marca emblemática",
    title: "El comercial de Toddy y la niña del fondo",
    question: "¿Qué es la leyenda de la niña del comercial de Toddy?",
    answer:
      "Es una leyenda urbana venezolana sobre un comercial de los años noventa: al fondo de una escena se ve la silueta de una niña que, según quienes la cuentan, no debía estar ahí. En el Cuento repasamos las versiones que circulan, sin dar ninguna por cierta.",
    entry: "El tema nos llegó por los comentarios de la audiencia y lo investigamos para llevarlo a la mesa.",
    explanation: [
      "El comercial mostraba a un muchacho y a su abuela, que resolvían una discusión con un Toddy. Una versión dice que la niña era la hija de la dueña de la casa y salió en la toma por error. Otra sostiene que se grabó en un set de RCTV levantado donde antes hubo una casa que se derrumbó, y cita a trabajadores que aseguran que ninguna niña pudo pasar por allí.",
      "Nosotros mismos llamamos a la primera «la versión aburrida» y a la segunda «la divertida». Lo que cualquiera puede comprobar viendo el plano es que hay una silueta y que no se le distingue el rostro.",
    ],
    anecdote: "Cerramos con uno de los dos anunciando que se iba a preparar un Toddy de inmediato, a ver qué veía por ahí.",
    related: [ficha("harina-pan", "Harina P.A.N.: la mujer del empaque y el significado del nombre"), blog("leyendas-urbanas-venezuela", "Leyendas urbanas de Venezuela"), coleccion("nostalgia-y-cultura-popular", "Nostalgia y cultura popular"), { label: "Guerra de Comerciales", href: "/#guerra-comerciales" }],
  },
  // ───────── Marketing ─────────
  {
    slug: "anuncios-del-super-bowl", area: "marketing", scope: "mundo", kind: "Marketing",
    title: "Cuánto cuesta anunciar en el Super Bowl",
    question: "¿Cuánto cuesta un comercial en el Super Bowl?",
    answer:
      "En el episodio sobre el Super Bowl de 2024 dijimos que cada 30 segundos costaban 7 millones, y que desde que hacemos estos análisis la cifra pasó de 3 millones a 5 y luego a 7.",
    entry: "Llevamos años sentándonos a ver el Super Bowl con libreta: lo llamamos el gran muestrario publicitario de Estados Unidos y probablemente uno de los más importantes del mundo.",
    explanation: [
      "En el episodio de 2024 lo ordenamos en cuatro pilares: el deporte, los comerciales, el show del medio tiempo y la gastronomía. Ese año hablamos del efecto de Taylor Swift en la audiencia y citamos un análisis según el cual cerca de 22% de las personas decía seguir a los Chiefs por ella.",
      "En un Cuento hicimos el top 5 de los comerciales más caros. Ahí aparecen «Before Alexa», de 90 segundos, que según lo que contamos costó 20,4 millones de dólares; «Loretta», de Google, a 230 mil dólares el segundo; y un spot de Cadillac de 25,5 millones.",
    ],
    anecdote:
      "Con las cuentas en la mano, la conclusión de la mesa fue que con un segundo de ese presupuesto hacíamos diez temporadas de un podcast. También dijimos que la inflación de Estados Unidos la hemos vivido a través del precio de esos 30 segundos.",
    related: [episodio("naP5KWPPTwk", "Super Bowl 2024: aciertos y desaciertos"), ficha("campanas-para-ganar-un-oscar", "El marketing detrás de un Oscar"), coleccion("publicidad-y-marcas", "Publicidad y marcas"), tema("publicidad", "Publicidad")],
  },
  {
    slug: "campanas-para-ganar-un-oscar", area: "marketing", scope: "mundo", kind: "Marketing",
    title: "El marketing detrás de un Oscar",
    question: "¿Cómo se hace campaña para ganar un Oscar?",
    answer:
      "En un episodio de 2020 explicamos que detrás de cada ganador hay una estrategia dirigida a los votantes: dijimos que son unas 8.000 personas las que deciden y que, en promedio, cada uno de los estudios con más nominaciones invirtió 100 millones de dólares para promocionar sus películas.",
    entry: "Solemos creer que una película gana por cosas que nadie controla: un buen guion, una gran fotografía. En el episodio dijimos que eso puede ser verdad y que, además, hay una gran estrategia de marketing.",
    explanation: [
      "Dimos la lista de estudios con más nominaciones de ese año: Netflix con 24, Disney con 23, Sony con 20, Warner con 12, Universal con 11, Neon con 8 y Lionsgate con 6.",
      "También comentamos la teoría de un productor de Hollywood especialista en estas campañas: que el discurso del director de «Parasite», con su admiración por Quentin Tarantino y Martin Scorsese, estaba escrito y guionizado. Y recordamos el caso de «Roma», donde la historia de la actriz principal y de su casting se contó más allá de la película. La idea que sacamos es que el relato alrededor de una película empieza a construirse mucho antes de la ceremonia.",
    ],
    anecdote: "Uno de nosotros recordó que hay gente convencida de que el jurado del Oscar son doce personas. Pasar de doce a ocho mil cambia la tarea: a toda esa gente hay que hacerle llegar un mensaje.",
    related: [episodio("n5sTCpjti_0", "DeMentes 31: marcas, cine y los Oscar"), ficha("anuncios-del-super-bowl", "Cuánto cuesta anunciar en el Super Bowl"), cuento("4MMwFT8bAR4", "Secretos de las votaciones en los Oscars"), tema("cine-y-series", "Cine y series")],
  },
  {
    slug: "baby-yoda-y-disney", area: "marketing", scope: "mundo", kind: "Marketing",
    title: "Baby Yoda y el día que Disney quiso frenar un meme",
    question: "¿Qué pasó entre Disney y los GIF de Baby Yoda?",
    answer:
      "En un episodio de 2019 contamos que, cuando las imágenes de Baby Yoda empezaron a rodar por internet, Disney pidió retirarlas y Giphy bajó los GIF. La comunidad reaccionó, Giphy publicó un comunicado en el que habló de una confusión y los GIF volvieron.",
    entry: "Baby Yoda salió de «The Mandalorian», una serie exclusiva de Disney+. En pocas semanas estaba en todas partes.",
    explanation: [
      "Usamos el caso para hablar de hackear la cultura pop, que definimos como todo lo que constituye la moda popular: lo que le gusta a la mayoría. Si la gente se comunica y se ríe con un meme, ese meme es parte de la cultura pop.",
      "Nuestra lectura fue que Disney reaccionó con la lógica de antes de las redes: si yo lo hice, que nadie lo copie. Cuando evitas que lo copien, la gente deja de compartirlo y menos personas se enteran. Por eso dijimos que hoy lo más valioso para una imagen es que la compartan, y que Disney estuvo a punto de perderse una de las campañas más exitosas de su historia.",
    ],
    anecdote: "Lo dijimos sin anestesia: a menos que estuvieras metido en un garaje sin señal, en esas semanas te habías cruzado con Baby Yoda.",
    related: [episodio("-nc2pXVn5jA", "DeMentes 27: la importancia de hackear la cultura pop"), ficha("game-of-thrones", "Game of Thrones como fenómeno de conversación"), tema("marcas-y-branding", "Marcas y branding")],
  },
  {
    slug: "messi-al-psg", area: "marketing", scope: "mundo", kind: "Marketing",
    title: "La llegada de Messi al PSG como caso de comunicación",
    question: "¿Qué enseñó la llegada de Messi al PSG sobre comunicación y marketing?",
    answer:
      "Que lo inesperado dispara la conversación. En el episodio de 2021 analizamos cómo el anuncio de la salida del Barcelona, cuando todos esperaban la renovación, puso a prueba la capacidad del PSG para reaccionar y sacarle provecho a una noticia que nadie tenía prevista.",
    entry: "Según lo repasamos en el episodio, un día todos los medios decían que al siguiente Messi firmaba con el Barcelona. Al día siguiente el club anunció lo contrario.",
    explanation: [
      "Nos fijamos en el trabajo del PSG con las historias satélite: si Mbappé, Neymar y Messi jugarían juntos, qué número llevaría la camiseta, cómo eran las historias alrededor de la familia. Cada una tenía fuerza propia y mantenía a la gente conversando.",
      "Con las cifras fuimos cuidadosos. Comentamos que el video de la llegada triplicó las reproducciones habituales de la cuenta del club, y que sobre las camisetas había un dato de 180.000 vendidas el día de la presentación y otro de 800.000 en 24 horas. Este último, lo dijimos en el episodio, no lo pudimos verificar.",
    ],
    anecdote: "Al fanático de la mesa le encantó que los medios llamaran a todo aquello «la segunda revolución francesa». El otro encontró un par de coincidencias entre Messi y Napoleón, empezando por el tamaño.",
    related: [episodio("Z13NjqNVA8o", "¿Qué podemos aprender de la llegada de Messi al PSG?"), ficha("baby-yoda-y-disney", "Baby Yoda y el día que Disney quiso frenar un meme"), tema("marketing-y-estrategia", "Marketing y estrategia"), tema("futbol", "Fútbol")],
  },
  {
    slug: "desinfluencia", area: "marketing", scope: "mundo", kind: "Marketing",
    title: "La desinfluencia",
    question: "¿Qué es la desinfluencia?",
    answer:
      "Es la tendencia de creadores que hacen reseñas honestas de productos, incluso para decir que no cumplen lo que prometen. Así la describimos en un episodio de 2023, cuando el término empezaba a rodar.",
    entry: "Contamos el caso de una creadora que, en un live, decidió ser dura con productos de los que esperaba mucho. Ese live tuvo sus mejores reacciones y le sumó seguidores, así que armó una serie dedicada a la desinfluencia.",
    explanation: [
      "Su conclusión, según lo comentamos, fue que el 90% de los productos que había probado por recomendación de gente en la que creía no la había convencido.",
      "Lo pusimos en contexto con cifras de la industria: dijimos que la inversión global en marketing de influencia pasó de 9.700 millones de dólares en 2020 a 13.800 en 2021 y unos 15.000 en 2022. Para nosotros la influencia funciona cuando lo que recomiendas se alinea con el estilo de vida y el contenido con el que construiste tu comunidad. Pusimos como ejemplo a Logan Paul, cuyo producto, dijimos, es coherente con la historia que construyó.",
    ],
    anecdote:
      "Propusimos un experimento que cualquiera puede hacer: revisa lo que viste en redes en las últimas 24 horas y cuenta cuántas de las personas que sigues intentaron venderte algo. Uno de nosotros confesó que hay una cuenta que lo manda al gimnasio cada vez que quiere comerse una pasta.",
    related: [episodio("-srpCJKbbyE", "El fenómeno de la desinfluencia"), ficha("mrbeast", "MrBeast y su fórmula a la vista de todos"), tema("marketing-de-influencia", "Marketing de influencia")],
  },
  // ───────── Cultura pop global ─────────
  {
    slug: "mrbeast", area: "cultura-pop", scope: "mundo", kind: "Cultura pop",
    title: "MrBeast y su fórmula a la vista de todos",
    question: "¿Por qué MrBeast es un caso de estudio?",
    answer:
      "Por la escala y por el método. Cuando le dedicamos un episodio en 2023 tenía, según los datos que dimos, casi 23.000 millones de reproducciones y más de 135 millones de suscriptores en su canal principal de YouTube, y nunca ha tenido problema en explicar cómo lo hace.",
    entry: "Partimos de una entrevista que le hizo Lex Fridman, en la que conversaron sobre el futuro de YouTube, Twitter, TikTok e Instagram.",
    explanation: [
      "Lo que más nos llamó la atención fue su manera de pensar el tiempo. En una época de contenidos que mueren en 24 horas, MrBeast respondió que uno de sus videos probablemente llegaría a los mil millones de reproducciones en unos quince años. Hace videos pensando en que se sigan viendo.",
      "También comentamos que comparte su fórmula abiertamente y que aun así es casi imposible copiarlo, por la magnitud económica de lo que produce. En otro video hablamos de cómo vive: en su estudio, con varios sets conectados y varios videos en producción al mismo tiempo.",
    ],
    anecdote: "En ese video nos comparamos con él, en broma: MrBeast está corriendo como siete videos a la vez, igualito que nosotros, que estábamos haciendo bolas criollas.",
    related: [episodio("82nODfJ-gss", "MrBeast, eres nuestro Big Boss"), episodio("snnVvelQty8", "Ibai Llanos y MrBeast: cómo dominar el entretenimiento digital"), ficha("desinfluencia", "La desinfluencia"), tema("creacion-de-contenido", "Creación de contenido")],
  },
  {
    slug: "game-of-thrones", area: "cultura-pop", scope: "mundo", kind: "Cultura pop",
    title: "Game of Thrones como fenómeno de conversación",
    question: "¿Por qué Game of Thrones dominaba la conversación en redes?",
    answer:
      "En un episodio de 2019 lo comparamos con los grandes eventos deportivos: con una audiencia mucho menor que la de un Super Bowl, cada domingo ocupaba los primeros puestos de las tendencias en Twitter. Nuestra explicación apuntó a las emociones que provocaba cada capítulo.",
    entry: "Dimos los números que teníamos entonces: unos 17 millones de personas en Estados Unidos en el estreno de la temporada 8 y cerca de 40 millones a nivel global, frente a más de 100 millones de un Super Bowl.",
    explanation: [
      "La pregunta era por qué esos eventos, con más público, no llenaban las redes del mismo modo. Citamos un estudio según el cual los contenidos que mueven emociones como la incertidumbre o la rabia se comparten más rápido, y dijimos que eso era lo que generaba cada episodio.",
      "Años después, en un Cuento, comentamos las declaraciones de George R. R. Martin sobre los productores y guionistas que toman libros importantes para la gente y hacen con ellos lo que quieren. Aclaramos que él no nombró el final de la serie, y también recordamos la crítica que le hacen a él: no ha terminado de escribir la saga.",
    ],
    anecdote: "Ese Cuento terminó con una apuesta: uno de nosotros aseguró, sin haberla visto, que la adaptación de «Cien años de soledad» sería peor que el libro.",
    related: [episodio("0IFPsmGCeN0", "DeMentes 10: ¿por qué Game of Thrones?"), ficha("baby-yoda-y-disney", "Baby Yoda y el día que Disney quiso frenar un meme"), tema("cine-y-series", "Cine y series")],
  },
  {
    slug: "toy-story-2", area: "cultura-pop", scope: "mundo", kind: "Cultura pop",
    title: "El día que casi se borra Toy Story 2",
    question: "¿Es verdad que Toy Story 2 casi se pierde?",
    answer:
      "Así lo contamos en un Cuento: cerca de la fecha de entrega, un comando ejecutado por un animador empezó a borrar los archivos del proyecto en las computadoras interconectadas. La película se salvó porque una integrante del equipo, que acababa de ser mamá, tenía una copia completa en su casa para trabajar desde allí.",
    entry: "El director del proyecto se sentó a buscar una escena y no la encontró. Después notó que otras también estaban desapareciendo.",
    explanation: [
      "Según el relato, gracias a esa copia se perdieron solo las últimas semanas de trabajo y no diez meses de película. También contamos que nunca se supo quién fue el animador.",
      "En otro Cuento hablamos de Woody y su frase «hay una serpiente en mi bota». Uno de nosotros defendió una teoría: que la frase se atribuye a los vaqueros con síndrome de abstinencia. Es una teoría de fanáticos, y el otro la recibió con la duda del caso: cuesta creer que nadie revisara el guion.",
    ],
    anecdote: "La moraleja del Cuento fue nuestra y en chiste: tengan hijos, porque esos chamos siempre traen un pan debajo del brazo.",
    related: [ficha("volver-al-futuro", "Volver al futuro, la película que rechazaron"), cuento("cJ4Zy4q-Tpc", "La verdadera historia de Woody"), tema("cine-y-series", "Cine y series")],
  },
  {
    slug: "volver-al-futuro", area: "cultura-pop", scope: "mundo", kind: "Cultura pop",
    title: "Volver al futuro, la película que rechazaron",
    question: "¿Por qué rechazaron «Volver al futuro»?",
    answer:
      "En el Cuento decimos que más de 40 estudios la rechazaron: para la época, dominada por las comedias juveniles, la consideraban demasiado suave. Disney la descartó por otro motivo: la relación de Marty con la versión joven de su mamá le pareció escandalosa para su marca familiar.",
    entry: "Hoy es un clásico. Cuando buscaba quién la hiciera, era un guion que nadie quería.",
    explanation: [
      "La salida, según lo contamos, llegó con Steven Spielberg, que confió en el proyecto. La película fue el éxito del año 85.",
      "Nos quedamos con la idea del rechazo: la misma historia que a unos les parecía muy sana, a otros les parecía atrevida. Ninguno vio lo que después cambió la cultura pop.",
    ],
    anecdote: "En la mesa nos imaginamos la cara de los que dijeron que no. Y confesamos que todavía queremos un condensador de flujo.",
    related: [ficha("toy-story-2", "El día que casi se borra Toy Story 2"), ficha("pac-man-nivel-256", "El nivel 256 de Pac-Man"), tema("cine-y-series", "Cine y series")],
  },
  {
    slug: "pac-man-nivel-256", area: "cultura-pop", scope: "mundo", kind: "Cultura pop",
    title: "El nivel 256 de Pac-Man",
    question: "¿Por qué nadie puede pasar el nivel 256 de Pac-Man?",
    answer:
      "Por un error de programación, según lo contamos en el Cuento: los programadores usaron contadores de 8 bits para los niveles, que llegan hasta 255. Al cargar el 256 el juego falla y la mitad derecha de la pantalla se llena de símbolos. Lo llaman la «kill screen».",
    entry: "La primera hipótesis en la mesa fue la velocidad: que a ese nivel ya no hay quien juegue. La respuesta estaba en el código.",
    explanation: [
      "Lo que describimos es un techo técnico: con 8 bits el contador de niveles no pasa de 255 y el juego no sabe qué hacer con el siguiente.",
      "Nos hizo gracia que uno de los videojuegos más famosos del mundo tenga un final que nadie diseñó.",
    ],
    anecdote: "Uno de nosotros admitió que no llega ni al nivel 30. El otro sacó una conclusión optimista: si los jugadores llegaron hasta donde el programa no daba más, hay esperanza frente a la inteligencia artificial.",
    related: [ficha("volver-al-futuro", "Volver al futuro, la película que rechazaron"), ficha("teclado-qwerty", "Por qué el teclado es QWERTY"), tema("videojuegos-y-esports", "Videojuegos y esports")],
  },
  // ───────── Historias del mundo ─────────
  {
    slug: "universo-25", area: "historias-y-personajes", scope: "mundo", kind: "Historia del mundo",
    title: "Universo 25, el experimento de la ciudad de ratones",
    question: "¿Qué fue el experimento Universo 25?",
    answer:
      "Según el Cuento, en los años setenta John Calhoun construyó una colonia ideal para ratones: comida ilimitada, clima ideal y ningún depredador. Estaba diseñada para 3.800 ratones y empezó con ocho. Al llegar a 2.200, todo colapsó.",
    entry: "Lo presentamos con una pregunta exagerada, como nos gusta: ¿un experimento con ratones predijo el fin de la humanidad?",
    explanation: [
      "Contamos que los machos se volvieron violentos, que las hembras atacaban a sus crías y que apareció un grupo al que llamaron «los bellos»: ratones que solo comían, dormían y se arreglaban. Perdieron el instinto de reproducirse y la natalidad cayó a cero.",
      "La frase con la que cerramos fue que un paraíso se volvió una distopía por exceso de abundancia. Esa es la lectura del Cuento. Lo de predecir el fin de la humanidad era el gancho; para sacar conclusiones sobre las personas hay que ir a los estudios originales.",
    ],
    anecdote: "Cuando dijimos que era una ciudad perfecta, la pregunta de vuelta fue si tenía wifi y ChatGPT.",
    related: [ficha("teclado-qwerty", "Por qué el teclado es QWERTY"), ficha("slinky", "Slinky, el juguete que salió de un resorte caído"), coleccion("ciencia-y-tecnologia", "Ciencia y tecnología")],
  },
  {
    slug: "teclado-qwerty", area: "historias-y-personajes", scope: "mundo", kind: "Historia del mundo",
    title: "Por qué el teclado es QWERTY",
    question: "¿Por qué las letras del teclado están en ese orden?",
    answer:
      "La explicación que damos en el Cuento: el diseño QWERTY nació en 1873 para las máquinas de escribir mecánicas. Si se escribía muy rápido, las varillas de metal se trababan, y Christopher Sholes separó las letras más usadas para evitar que chocaran.",
    entry: "Lo contamos con una provocación: el teclado se creó para frenarte.",
    explanation: [
      "Según el relato, poner lejos las letras comunes obligaba a hacer pausas y la máquina dejaba de atascarse. Era la solución a un problema mecánico.",
      "Los teclados de hoy no tienen varillas y el orden sigue igual. En la mesa la respuesta fue la costumbre, y de ahí salió la pregunta que nos quedó dando vueltas: cuántas cosas seguimos usando por costumbre y sin que nos hagan falta.",
    ],
    anecdote: "Sacamos la cuenta en vivo: 150 años con el mismo teclado.",
    related: [ficha("slinky", "Slinky, el juguete que salió de un resorte caído"), ficha("pac-man-nivel-256", "El nivel 256 de Pac-Man"), coleccion("ciencia-y-tecnologia", "Ciencia y tecnología")],
  },
  {
    slug: "slinky", area: "historias-y-personajes", scope: "mundo", kind: "Historia del mundo",
    title: "Slinky, el juguete que salió de un resorte caído",
    question: "¿Cómo se inventó el Slinky?",
    answer:
      "Según el Cuento, en 1943 Richard James trabajaba en resortes para estabilizar equipos de barcos. Uno se le cayó y, en vez de rodar, empezó a bajar dando saltos. De ahí salió el juguete.",
    entry: "Hablamos del espiral de metal que baja las escaleras.",
    explanation: [
      "El resorte falló en su objetivo original y funcionó como juguete. En el Cuento damos un dato de ventas: 400 unidades en Filadelfia en 90 minutos.",
      "Lo contamos como la historia de un fracaso que cambió de rumbo: de la ingeniería naval a la juguetería.",
    ],
    anecdote: "Antes de llegar al Slinky, la mesa se desvió hacia una pista de Hot Wheels que uno de nosotros compró en diciembre. Buenísima, según él.",
    related: [ficha("teclado-qwerty", "Por qué el teclado es QWERTY"), ficha("universo-25", "Universo 25, el experimento de la ciudad de ratones"), coleccion("ciencia-y-tecnologia", "Ciencia y tecnología")],
  },
  {
    slug: "chicle-en-singapur", area: "historias-y-personajes", scope: "mundo", kind: "Historia del mundo",
    title: "Por qué en Singapur está prohibido el chicle",
    question: "¿Es verdad que el chicle está prohibido en Singapur?",
    answer:
      "Según el Cuento, sí: la ley se aprobó en 1992 porque el gobierno gastaba millones de dólares limpiando las vías del tren, donde la gente escupía los chicles. Contamos también que una bola de chicle tapó un mecanismo del metro y casi causa un accidente, y que la multa es de mil dólares.",
    entry: "Empezamos por lo que nos tocó de cerca: los profesores regañando por masticar chicle en el salón.",
    explanation: [
      "La razón que damos es de mantenimiento y de seguridad en el transporte público. El monto de la multa y el episodio del metro son los que contamos en el video.",
      "Es un Cuento de menos de un minuto. Sirve para saber que la norma existe y cómo se cuenta su origen.",
    ],
    anecdote: "Uno de nosotros recordó lo que aparece cuando volteas una mesa: todos los sabores de chicle. Y pidió imaginarse eso mismo en un metro.",
    related: [ficha("reloj-astronomico-de-praga", "La leyenda del reloj astronómico de Praga"), ficha("universo-25", "Universo 25, el experimento de la ciudad de ratones"), coleccion("mundo", "Mundo")],
  },
  {
    slug: "reloj-astronomico-de-praga", area: "historias-y-personajes", scope: "mundo", kind: "Historia del mundo",
    title: "La leyenda del reloj astronómico de Praga",
    question: "¿Qué dice la leyenda del reloj astronómico de Praga?",
    answer:
      "Que la ciudad encargó el reloj a un maestro relojero llamado Hanus y que, para que nadie pudiera copiarlo, los gobernantes decidieron quemarle los ojos. Según la leyenda, Hanus respondió hechizando el reloj. Es un relato tradicional y como leyenda lo contamos.",
    entry: "En el Cuento lo llamamos el reloj que le da pánico a la gente: se dice que cuando no da la hora pasan cosas terribles.",
    explanation: [
      "Contamos que la obra fue tan importante que la nombraron amuleto de la suerte de la ciudad. De ahí viene el resto del cuento: el temor a que se detenga.",
      "Lo relacionamos con otra leyenda que ya habíamos echado en el programa, la de un reloj en el estado Carabobo, y dijimos que el de Praga es su «primo».",
    ],
    anecdote: "A la pregunta de si existe un reloj que da pánico, la primera respuesta en la mesa fue inmediata: el despertador.",
    related: [ficha("chicle-en-singapur", "Por qué en Singapur está prohibido el chicle"), coleccion("leyendas-y-mitos", "Leyendas y mitos"), coleccion("mundo", "Mundo")],
  },
  // ───────── Gastronomía ─────────
  {
    slug: "pan-de-jamon", area: "gastronomia", scope: "venezuela", kind: "Gastronomía",
    title: "El pan de jamón: una receta caraqueña de 1905",
    question: "¿De dónde viene el pan de jamón?",
    answer:
      "Según el Cuento, la teoría más aceptada lo fecha en 1905 y se lo atribuye a un italiano, Gustavo Ramella, que lo hizo en su panadería de la esquina de Gradillas, en Caracas. La primera receta no llevaba aceitunas ni pasas.",
    entry: "Arrancamos en pleno diciembre, con varios panes ya probados, y con una sorpresa: una receta que parece ancestral tiene poco más de un siglo.",
    explanation: [
      "Contamos la fecha y el lugar como la teoría más aceptada, que así la presentamos en el video. De ahí salió la conclusión de la mesa: el pan de jamón, más que venezolano, es caraqueño. Las aceitunas y las pasas llegaron después, y para uno de nosotros eso lo mejoró.",
      "En otro Cuento hablamos del jamón. Ahí se dijo que el de los primeros panes era jamón de York que venía en barco de Estados Unidos e Inglaterra, envuelto en un paño para conservarlo porque no viajaba refrigerado. Un chef invitado defendió el jamón ahumado y explicó por qué deja las pasas y las aceitunas: una aporta lo dulce y la otra lo salado.",
    ],
    anecdote: "Cuando salió el dato de los 120 años, la respuesta en la mesa fue la de una abuela: «un pavo». Y al adivinar que la panadería quedaba cerca de la Plaza Bolívar, hubo que preguntar quién estaba leyendo el guion del otro.",
    related: [ficha("guasacaca", "La guasacaca nació sin aguacate"), cuento("bLKDX1MlKaU", "La historia del tequeño"), coleccion("gastronomia", "Gastronomía"), tema("gastronomia-venezolana", "Gastronomía venezolana")],
  },
  {
    slug: "guasacaca", area: "gastronomia", scope: "venezuela", kind: "Gastronomía",
    title: "La guasacaca nació sin aguacate",
    question: "¿La guasacaca original llevaba aguacate?",
    answer:
      "En el Cuento contamos que la guasacaca original era una salsa picante para carnes asadas, nacida en la región central del país, con ají, perejil, cilantro, ajo, cebolla, pimentón y vinagre. El aguacate llegó en una versión más reciente.",
    entry: "Empezamos con una afirmación que a uno de los dos le pareció una ofensa personal: la guasacaca, sin aguacate.",
    explanation: [
      "La explicación que dimos es de cocina. El aguacate le da cremosidad y le baja la intensidad al picante, y con eso la salsa pasó a acompañar empanadas y parrillas. En la mesa se preguntó si aquello había sido una estrategia de marketing y la respuesta fue que se parece más a una evolución culinaria: gente probando en su cocina.",
      "También dijimos que mucha gente la confunde con el guacamole mexicano y que la nuestra se distingue por el ají criollo. Quedamos en que hoy conviven dos: la tradicional, sin aguacate, y la que conoce todo el mundo.",
    ],
    anecdote: "A la noticia le siguió una queja que repetimos varias veces: «he vivido en la mentira toda mi vida». El cierre fue una tregua, porque no encontramos nada a lo que el aguacate le quede mal.",
    related: [ficha("pan-de-jamon", "El pan de jamón: una receta caraqueña de 1905"), blog("historia-de-la-arepa", "Historia de la arepa"), coleccion("gastronomia", "Gastronomía"), tema("gastronomia-venezolana", "Gastronomía venezolana")],
  },
  {
    slug: "ensalada-cesar", area: "gastronomia", scope: "mundo", kind: "Gastronomía",
    title: "La ensalada César nació en Tijuana",
    question: "¿Dónde se inventó la ensalada César?",
    answer:
      "Según el Cuento, nació en Tijuana, México, en los años veinte. La preparó un inmigrante italiano, Caesar Cardini, un 4 de julio en que su cocina se estaba quedando sin suministros, con lo que tenía a mano y frente a los clientes.",
    entry: "El punto de partida fue la ensalada que uno pide en un restaurante italiano, y la defensa inmediata de que venía de Roma y del gran César.",
    explanation: [
      "Contamos que aquel día los estadounidenses celebraban su independencia del otro lado de la frontera, en tiempos de ley seca, y que a Cardini se le acababa la despensa. Juntó lechuga, crutones, aceite de oliva, queso parmesano y pan, y armó el plato en la sala como un espectáculo.",
      "El pollo y las anchoas de la salsa los presentamos como añadidos posteriores. La descripción que quedó en la mesa fue la de una improvisación mexicana con mano italiana.",
    ],
    anecdote: "La resistencia duró poco: «¿tú conoces algún mexicano que se llame César?». Terminamos recomendando pedirla la próxima vez junto con un taco.",
    related: [ficha("sushi-de-salmon", "El sushi de salmón y la campaña de Noruega"), ficha("pollo-frito", "De dónde viene el pollo frito"), coleccion("mundo", "Mundo"), tema("ramen-y-the-rameniers", "Ramen y The Rameniers")],
  },
  {
    slug: "sushi-de-salmon", area: "gastronomia", scope: "mundo", kind: "Gastronomía",
    title: "El sushi de salmón y la campaña de Noruega",
    question: "¿El sushi de salmón es japonés?",
    answer:
      "En el Cuento contamos que el sushi con salmón fue una iniciativa de empresarios noruegos en los años ochenta para vender más salmón. Hasta entonces en Japón ese pescado se consideraba peligroso por los parásitos y no se comía crudo.",
    entry: "Partimos del sushi que más se pide en Venezuela, el de salmón, y de la sospecha de que detrás había una estrategia de mercadeo.",
    explanation: [
      "Según lo que dijimos, los noruegos demostraron que su cultivo era seguro y remataron con una campaña en Tokio en la que regalaban sushi de salmón. En el video damos una cifra: hoy el 80% del sushi con salmón viene de Noruega.",
      "La otra mitad de la conversación fue una recomendación de viajero: en Japón el sushi que uno encuentra es de atún. La comparación que hicimos para explicarlo en criollo fue la de repartir desde Mérida arepas de trigo por toda Venezuela.",
    ],
    anecdote: "Uno de los dos llamó a aquello «qué asco de estrategia de marketing», dicho con admiración. El veredicto final sobre el de salmón fue de dos palabras: puro marketing.",
    related: [ficha("ensalada-cesar", "La ensalada César nació en Tijuana"), ficha("desinfluencia", "La desinfluencia"), tema("ramen-y-the-rameniers", "Ramen y The Rameniers"), coleccion("publicidad-y-marcas", "Publicidad y marcas")],
  },
  {
    slug: "pollo-frito", area: "gastronomia", scope: "mundo", kind: "Gastronomía",
    title: "De dónde viene el pollo frito",
    question: "¿El pollo frito es un invento de Estados Unidos?",
    answer:
      "En el Cuento dijimos que las primeras recetas conocidas vienen de Escocia. Muchos escoceses se mudaron al sur de Estados Unidos y de ahí salió la receta del pollo sureño que después se hizo famosa con Kentucky Fried Chicken.",
    entry: "Abrimos con una frase que sonó a herejía: el pollo frito no es gringo.",
    explanation: [
      "Además de la ruta de Escocia al sur de Estados Unidos, mencionamos que hay registros de pollo frito en la antigua Grecia y en el Imperio Romano. Enseguida vino un nombre en latín para el plato, y la aclaratoria en el mismo video: los registros existen y el nombre fue un invento nuestro para el chiste.",
      "En otro Cuento seguimos el hilo hasta Venezuela. Ahí contamos que el primer KFC del país abrió en Maracaibo, en la avenida Bella Vista, y que fue la primera franquicia de comida rápida que llegó.",
    ],
    anecdote: "La comparación de la mesa fue con la pizza hawaiana y el rollo Alaska, por aquello de los nombres que engañan. Y como pasa cada vez que hablamos de comida, terminamos con antojo y discutiendo si pedíamos unos nuggets.",
    related: [ficha("ensalada-cesar", "La ensalada César nació en Tijuana"), cuento("s1wOMpAy4tI", "La primera franquicia"), coleccion("gastronomia", "Gastronomía"), coleccion("mundo", "Mundo")],
  },
  // ───────── Viajes ─────────
  {
    slug: "salto-angel", area: "viajes", scope: "venezuela", kind: "Viajes",
    title: "El Salto Ángel antes de Jimmy Angel",
    question: "¿Quién reportó primero el Salto Ángel?",
    answer:
      "En el Cuento contamos que Ernesto Sánchez La Cruz, un explorador de Ciudad Bolívar, reportó en 1910 una caída de agua monumental en esa zona, 23 años antes del sobrevuelo de Jimmy Angel. Los pemones la conocen desde siempre como Kerepakupai Vená.",
    entry: "Empezamos por la versión que conoce todo el mundo: el piloto estadounidense que vio el salto desde su avioneta en 1933 y que en 1937 se estrelló arriba y tuvo que bajar a pie.",
    explanation: [
      "Luego vino el otro nombre. Según lo que dijimos, Sánchez La Cruz notificó su hallazgo en el boletín de la Casa Blohm, una casa comercial importante de la época. Fue un reporte local, sin la difusión que tuvo la aventura de Angel.",
      "La lectura de la mesa fue de mercadeo: la historia de la avioneta era más épica y acaparó las noticias. Aclaramos que nadie le quita el mérito a Jimmy Angel como piloto, y que el asunto es darle su puesto a Sánchez La Cruz y a los pemones.",
    ],
    anecdote: "Antes de saber la historia, la primera teoría sobre el nombre fue que el hombre era un querubín. Cerramos proponiendo, medio en serio, que «La Cruz Falls» tampoco suena mal.",
    related: [ficha("los-roques", "Los Roques antes del turismo"), tema("turismo-en-venezuela", "Turismo en Venezuela"), tema("montana-y-aventura", "Montaña y aventura"), coleccion("historia-de-venezuela", "Historia de Venezuela")],
  },
  {
    slug: "los-roques", area: "viajes", scope: "venezuela", kind: "Viajes",
    title: "Los Roques antes del turismo",
    question: "¿Desde cuándo va gente a Los Roques?",
    answer:
      "Según el Cuento, desde antes de la colonia: los indígenas iban al archipiélago a pescar, cazar tortugas y buscar sal. Después los españoles llegaron por las perlas y tomaron el control de la zona.",
    entry: "Partimos de Los Roques como uno de los destinos turísticos más importantes del país y nos devolvimos varios siglos.",
    explanation: [
      "La parte que más nos gustó es la de los nombres. Contamos que también llegó mucha gente de Bonaire, Curazao y Aruba, que hablaba papiamento, y que en buena medida fueron ellos quienes nombraron los cayos.",
      "En el video explicamos que la palabra para cayo sonaba como «ki», y que por eso tantos nombres del archipiélago terminan así, como Francisquí y Madrisquí. Es la explicación que dimos en el programa, contada de oído.",
    ],
    anecdote: "A la noticia de que en la colonia ya se iba a Los Roques, la respuesta en la mesa fue que en ese momento los pasajes eran más baratos. También hubo una versión con indígenas tomando cocadas frías, que le cargamos enseguida al guionista.",
    related: [ficha("salto-angel", "El Salto Ángel antes de Jimmy Angel"), cuento("gXUA-2YP19E", "Las mejores playas de Venezuela"), tema("turismo-en-venezuela", "Turismo en Venezuela"), coleccion("historia-de-venezuela", "Historia de Venezuela")],
  },
  {
    slug: "viaje-en-taxi-mas-largo", area: "viajes", scope: "mundo", kind: "Viajes",
    title: "El viaje en taxi más largo del mundo",
    question: "¿Cuál es el viaje en taxi más largo que se ha hecho?",
    answer:
      "En el Cuento contamos el récord de tres amigos que recorrieron 50 países en taxi: unos 70.000 kilómetros en 15 meses. Según el video, la carrera costó 100.000 dólares y en China marcaron además la mayor altitud alcanzada por un automóvil, 5.224 metros.",
    entry: "La pregunta con que abrimos fue práctica: si esa carrera se pagó al principio o al final.",
    explanation: [
      "Para dimensionar la distancia hicimos una cuenta casera: de Caracas al Polo Norte hay unos 9.000 kilómetros, así que el taxi dio varias veces esa vuelta. En el Cuento mencionamos a los tres viajeros por su nombre, empezando por Paul Archer.",
      "El dato de la altitud fue el que más sorprendió en la mesa, porque es un segundo récord dentro del mismo viaje.",
    ],
    anecdote: "El remate fue un consejo para los tres: poner una universidad como destino final para que les saliera el descuento. Con la cuenta que hicimos, se habrían ahorrado 10.000 dólares.",
    disclosure: "El Cuento incluye una mención comercial de la aplicación Yummy Rides.",
    related: [ficha("tienda-de-equipaje-perdido", "La tienda que vende el equipaje perdido"), ficha("mina-de-sal-de-slanic-prahova", "La mina de sal de Slănic Prahova"), cuento("AbALqWDE7mU", "Países más visitados"), coleccion("mundo", "Mundo")],
  },
  {
    slug: "mina-de-sal-de-slanic-prahova", area: "viajes", scope: "mundo", kind: "Viajes",
    title: "La mina de sal de Slănic Prahova",
    question: "¿Qué es la «París subterránea» de Rumanía?",
    answer:
      "Es una mina de sal a unos 100 kilómetros de Bucarest que se visita como atracción. En el Cuento dijimos que mantiene unos 12 grados y 50% de humedad, sin alérgenos, y que mucha gente va a tratarse enfermedades respiratorias.",
    entry: "Cuando salió lo de una París bajo tierra, la primera respuesta fue «las catacumbas». De eso ya habíamos hablado, y esto era otra cosa.",
    explanation: [
      "Contamos que el apodo viene de los juegos de luces dentro de la mina. La comparamos con dos sitios que conocemos mejor: la catedral de sal de Colombia y la catedral de cuarzo de Margarita, a la que fuimos.",
      "Lo de las propiedades curativas lo dijimos así en el Cuento: temperatura estable, humedad media y aire sin alérgenos. Es la razón que dimos para que tanta gente la visite.",
    ],
    anecdote: "Hubo una pausa para evaluar la pronunciación del nombre en rumano, con resultado discutible. Y una defensa de la catedral de sal de Bogotá, donde nos contaron que al menos hacen masajes de pie.",
    related: [ficha("reloj-astronomico-de-praga", "La leyenda del reloj astronómico de Praga"), ficha("viaje-en-taxi-mas-largo", "El viaje en taxi más largo del mundo"), cuento("WD8D8ykFNOI", "La catedral de cuarzo"), coleccion("mundo", "Mundo")],
  },
  {
    slug: "tienda-de-equipaje-perdido", area: "viajes", scope: "mundo", kind: "Viajes",
    title: "La tienda que vende el equipaje perdido",
    question: "¿Qué pasa con las maletas que nadie reclama?",
    answer:
      "En el Cuento contamos que las aerolíneas devuelven casi todas las maletas perdidas y que, pasados 90 días sin reclamo, el equipaje deja de ser de su dueño y va a una tienda llamada Unclaimed Baggage, que lo abre y vende su contenido.",
    entry: "La primera reacción en la mesa fue que eso tendría que ser ilegal.",
    explanation: [
      "Según el video, las aerolíneas rastrean las maletas y en el 99% de los casos logran devolverlas. Lo que llega a la tienda es el resto, y ahí se vende ropa, joyas, electrónica y libros.",
      "Dijimos que no todo se pone a la venta y que han aparecido piezas de Louis Vuitton o Gucci hasta por 20 dólares. Lo presentamos también como una forma de reciclar ropa.",
    ],
    anecdote: "Uno de nosotros contó que ha perdido como quince maletas y prefirió no dar nombres de aerolíneas. La única condición que pusimos para comprar ahí fue que la ropa venga lavada.",
    related: [ficha("viaje-en-taxi-mas-largo", "El viaje en taxi más largo del mundo"), ficha("chicle-en-singapur", "Por qué en Singapur está prohibido el chicle"), cuento("jPaypCQWMZ0", "Hotel de un dólar"), coleccion("mundo", "Mundo")],
  },
  // ───────── Deportes ─────────
  {
    slug: "heroes-de-portland-1992", area: "deportes", scope: "venezuela", kind: "Deportes",
    title: "Los Héroes de Portland de 1992",
    question: "¿Quiénes fueron los Héroes de Portland?",
    answer:
      "Así se conoce al equipo venezolano de baloncesto que en 1992 se codeó con el Dream Team de Michael Jordan y Magic Johnson. En el Cuento hablamos de ver a Venezuela en una final del más alto nivel y recordamos que le ganó a Brasil, un rival dificilísimo en esa época.",
    entry: "Abrimos con una idea que nos gusta repetir: al venezolano le tocan las historias de David contra Goliat.",
    explanation: [
      "Lo contamos desde la costumbre de un país que celebra jonrones: ver a Venezuela en una final de baloncesto del más alto nivel era otra cosa. Insistimos en que no fue suerte.",
      "En el Cuento recordamos a Carl Herrera y sus dos anillos de la NBA. También nos detenemos en Rostyn González: su gancho y el estilo de jugar con el pelo largo se llevan su propio comentario.",
    ],
    anecdote: "Nos quedamos hablando del gancho de Rostyn González y de su pelo largo; después recordamos los dos anillos de Carl Herrera. Cerramos con una frase que nos sirve para más de una cosa: cuando decimos que Venezuela está a la altura, hablamos de la altura de Jordan.",
    related: [ficha("como-llego-el-beisbol-a-venezuela", "Cómo llegó el béisbol a Venezuela"), cuento("c7NcJVRyXzM", "Michael Jordan estuvo en Guatire"), tema("deportes-y-atletas", "Deportes y atletas"), tema("pelotica-de-goma", "Pelotica de Goma")],
  },
  {
    slug: "como-llego-el-beisbol-a-venezuela", area: "deportes", scope: "venezuela", kind: "Deportes",
    title: "Cómo llegó el béisbol a Venezuela",
    question: "¿Cómo llegó el béisbol a Venezuela?",
    answer:
      "Según el Cuento, lo trajeron a finales del siglo XIX los hijos de familias con dinero que estudiaban en Estados Unidos y volvían con guante, pelota y bate. En 1895 ya existía el Caracas Base Ball Club, el primer equipo del país.",
    entry: "Empezamos con una provocación: el béisbol, al principio, era cosa de sifrinos.",
    explanation: [
      "La comparación que hicimos fue con el pádel o el karting de hoy. Como nadie más tenía los implementos, el primer partido de aquel club lo jugaron ellos contra ellos.",
      "Contamos que la fiebre se fue regando y que en 1917 llegó a Catia, donde se fundó el Magallanes. En el video decimos que la zona empezó a conocerse así por el equipo, y no al revés.",
    ],
    anecdote: "Alguien recordó haber oído que aquellas pelotas eran más duras que el corazón de una suegra. La defensa de la suegra propia llegó de inmediato y hubo que pedir que siguiera el cuento.",
    related: [ficha("heroes-de-portland-1992", "Los Héroes de Portland de 1992"), cuento("tj-drziQ59E", "Países con más jugadores de la MLB"), tema("beisbol", "Béisbol"), tema("pelotica-de-goma", "Pelotica de Goma")],
  },
  {
    slug: "carlos-kaiser", area: "deportes", scope: "mundo", kind: "Deportes",
    title: "Carlos Kaiser, el futbolista que no jugaba",
    question: "¿Quién fue Carlos Henrique «el Kaiser»?",
    answer:
      "En el Cuento lo presentamos como un futbolista con 26 años de carrera y ningún gol. Su talento, dijimos, era la labia: amigos como Romário y Bebeto lo recomendaban a clubes grandes y él evitaba jugar alegando lesiones.",
    entry: "La primera duda en la mesa fue la lógica: un jugador así se cae solo en cuanto lo ponen en la cancha.",
    explanation: [
      "Ahí estaba el truco. Según lo que contamos, apenas empezaban los entrenamientos salía con una lesión, y como en esa época no había resonancias magnéticas, pasaba meses cobrando su sueldo.",
      "El episodio que más nos gustó es el de Francia, donde lo obligaron a entrar. En el video decimos que pateó todos los balones a la grada y lo explicó como un regalo para la afición.",
    ],
    anecdote: "Antes de oír el nombre, la apuesta en la mesa fue por un eterno suplente conocido. La calificación que le dimos al Kaiser fue «genialidad orientada a la maldad».",
    related: [ficha("origen-del-apodo-cule", "Por qué a los del Barça les dicen culés"), ficha("final-del-mundial-de-1930", "La final de 1930 se jugó con dos balones"), tema("futbol", "Fútbol"), tema("deportes-y-atletas", "Deportes y atletas")],
  },
  {
    slug: "origen-del-apodo-cule", area: "deportes", scope: "mundo", kind: "Deportes",
    title: "Por qué a los del Barça les dicen culés",
    question: "¿De dónde viene el apodo «culé»?",
    answer:
      "Según el Cuento, a principios del siglo pasado el Barcelona jugaba en un campo pequeño de la calle Indústria. Cuando se llenaba, la gente se sentaba sobre el muro y quien pasaba por la calle veía una fila de traseros. De «cul», en catalán, salió el apodo.",
    entry: "Avisamos desde el principio que los apodos del fútbol salen de las cosas más locas, y este cumple.",
    explanation: [
      "Para ubicarlo, comparamos aquel campo con el estadio Johan Cruyff y recordamos que el fútbol de entonces estaba lejos de los estadios gigantes de hoy.",
      "Lo que nos interesó fue la vuelta que dio la palabra. Empezó como burla de los transeúntes y terminó como identidad que la afición lleva con orgullo. Lo resumimos así en el video: de un vacilón salió una identidad cultural.",
    ],
    anecdote: "Al terminar, uno de los dos se negó a opinar del Barcelona: «en ese terreno yo no me meto». Lo dejamos en manos de los comentarios.",
    related: [ficha("carlos-kaiser", "Carlos Kaiser, el futbolista que no jugaba"), ficha("messi-al-psg", "La llegada de Messi al PSG como caso de comunicación"), tema("futbol", "Fútbol"), coleccion("mundo", "Mundo")],
  },
  {
    slug: "final-del-mundial-de-1930", area: "deportes", scope: "mundo", kind: "Deportes",
    title: "La final de 1930 se jugó con dos balones",
    question: "¿Por qué la final del Mundial de 1930 se jugó con dos balones?",
    answer:
      "En el Cuento contamos que Uruguay y Argentina desconfiaban cada uno de la pelota del otro, y que el árbitro resolvió usar la argentina en el primer tiempo y la uruguaya en el segundo. Argentina se fue al descanso ganando 2 a 1 y Uruguay terminó ganando 4 a 2.",
    entry: "Lo comparamos con el niño que es dueño de la pelota: si no juega con la suya, se la lleva y no juega nadie.",
    explanation: [
      "Según el relato del video, la pelota uruguaya era más pesada y más dura. Con ella en la cancha, Uruguay metió tres goles seguidos y le dio la vuelta al partido.",
      "Que el cambio de balón decidiera el resultado es la explicación que dimos en el programa. Es un cuento de fútbol y así lo echamos.",
    ],
    anecdote: "Quedó dicho en la mesa que, contado fuera de cámara, ese cuento no se lo habría creído nadie. La respuesta fue corta: «mitad y mitad».",
    related: [ficha("carlos-kaiser", "Carlos Kaiser, el futbolista que no jugaba"), cuento("4cUUN56HUR4", "Ganaron porque tenían Adidas"), tema("futbol", "Fútbol"), { label: "Vacílate El Fútbol 2026", href: "/vacilate-el-futbol" }],
  },
];

const FRAGMENTS = fragments as Record<string, FichaFragment[]>;
export const FICHAS: Ficha[] = DRAFTS.map((d) => {
  const list = FRAGMENTS[d.slug];
  if (!list?.length) throw new Error(`fichas: falta el fragmento literal de ${d.slug}`);
  return { ...d, fragments: list };
});
export const fichaBySlug = (slug: string) => FICHAS.find((f) => f.slug === slug);
export const fichasByArea = (area: AreaSlug) => FICHAS.filter((f) => f.area === area);
export const fichasByScope = (scope: ScopeSlug) => FICHAS.filter((f) => f.scope === scope);
/** Fichas de un tema alternando ámbitos, para vitrinas cortas como la de la portada. */
export const mixedByArea = (area: AreaSlug) => {
  const [a, b] = [fichasByArea(area).filter((f) => f.scope === "mundo"), fichasByArea(area).filter((f) => f.scope === "venezuela")];
  return Array.from({ length: Math.max(a.length, b.length) }).flatMap((_, i) => [a[i], b[i]].filter(Boolean)) as Ficha[];
};
export const areaBySlug = (slug: AreaSlug) => AREAS.find((a) => a.slug === slug)!;

/** Título del video sin etiquetas ni la firma del canal. */
export const videoTitle = (raw: string) =>
  raw.replace(/#[^\s#]+/g, "").replace(/^\s*VAC[IÍ]LATE ESTO:\s*/i, "").replace(/\s*[|IiLl]\s*Vac[ií]late\s+Esto(\s+Podcast)?(\s*[|I]\s*E[Pp]\.?\s*\d+)?\s*$/i, "")
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();
export const fichaFragmentUrl = (f: Pick<FichaFragment, "id" | "t">) => `https://www.youtube.com/watch?v=${f.id}&t=${Math.max(0, Math.floor(f.t))}s`;
export const fichaTitle = (f: Pick<Ficha, "title">) => `${f.title} | Biblioteca de Vacílate Esto`;
export const fichaDescription = (f: Ficha) => (f.answer.length <= 158 ? f.answer : `${f.answer.slice(0, 155).replace(/\s+\S*$/, "")}…`);

const SITE = "https://www.vacilateesto.com";
const latest = (f: Ficha) => f.fragments.map((x) => x.date).sort().slice(-1)[0];
export const fichaJsonLd = (f: Ficha) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article", "@id": `${SITE}${fichaPath(f.slug)}#ficha`, url: `${SITE}${fichaPath(f.slug)}`, mainEntityOfPage: `${SITE}${fichaPath(f.slug)}`,
      headline: f.title, description: fichaDescription(f), inLanguage: "es-VE", articleSection: areaBySlug(f.area).name, about: { "@type": "Thing", name: f.title }, keywords: `${areaBySlug(f.area).name}, ${scopeName(f.scope)}`,
      author: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Vacílate Esto", url: `${SITE}/` },
      publisher: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Vacílate Esto", url: `${SITE}/` },
      isPartOf: { "@id": `${SITE}${FICHAS_PATH}#pagina` },
      isBasedOn: f.fragments.map((x) => ({
        "@type": "Clip", name: videoTitle(x.title), description: x.x, startOffset: x.t, url: fichaFragmentUrl(x),
        isPartOf: { "@type": "VideoObject", name: videoTitle(x.title), description: videoTitle(x.title), url: `https://www.youtube.com/watch?v=${x.id}`, uploadDate: x.date, thumbnailUrl: `https://i.ytimg.com/vi/${x.id}/hqdefault.jpg` },
      })),
      dateModified: latest(f).slice(0, 10),
    },
    {
      "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Biblioteca de Vacílate Esto", item: `${SITE}${FICHAS_PATH}` },
        { "@type": "ListItem", position: 3, name: f.title, item: `${SITE}${fichaPath(f.slug)}` },
      ],
    },
  ],
});
