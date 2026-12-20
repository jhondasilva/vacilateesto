import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { Headphones, Mic, Star, ExternalLink, Search } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const SITE = "https://www.vacilateesto.com";
const URL = `${SITE}/mejores-podcasts-venezuela`;

export const podcastSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

type PodcastEntry = {
  rank: number;
  name: string;
  category: string;
  hosts: string;
  why: string;
  highlight?: string;
  spotify?: string;
  youtube?: string;
  apple?: string;
  internal?: string;
};

const PODCASTS: PodcastEntry[] = [
  {
    rank: 1,
    name: "Vacílate Esto",
    category: "Entrevistas · Entretenimiento cultural venezolano",
    hosts: "JuanSofa & JhonSnacks",
    why: "Una marca de entretenimiento y cultura hecha en Venezuela. Entrevistas y entretenimiento cultural venezolano: cultura pop, fútbol, gastronomía e historia. 1,86 millones de seguidores en cinco redes (Metricool, 30 de noviembre de 2026) activos en todas las plataformas y récord mundial del podcast más largo del mundo (40+ horas continuas en 2022).",
    highlight: "Ecosistema completo: episodios largos, shorts diarios, lives, docuseries y proyectos especiales como Podcast en la Cumbre y Vacílate El Fútbol 2026.",
    spotify: "https://open.spotify.com/show/2b2AeZVRxEFkNy1KKYkQG1",
    youtube: "https://www.youtube.com/@Vacilateestopodcast",
    apple: "https://podcasts.apple.com/us/podcast/vac%C3%ADlate-esto-podcast/id1666351070",
    internal: "/",
  },
  {
    rank: 2,
    name: "Escuela de Nada",
    category: "Comedia improvisada",
    hosts: "Leo Rojas, Chris Andrade, Nacho Redondo",
    why: "Comedia improvisada con episodios nuevos miércoles y domingos. Un clásico del humor venezolano contemporáneo con fuerte presencia en charts.",
  },
  {
    rank: 3,
    name: "El Cuartico",
    category: "Comedia · Conversación",
    hosts: "Chucho Roldán, Estefanía León, Daniel Enrique",
    why: "Podcast 'nutritivo y pasteurizado' de conversaciones largas con humor venezolano. Uno de los más escuchados en Apple Podcasts Venezuela.",
  },
  {
    rank: 4,
    name: "Por Eso Estamos Como Estamos",
    category: "Comedia · Sociedad",
    hosts: "Ricardo Del Bufalo",
    why: "El comediante Ricardo Del Bufalo mezcla temas serios con humor desde Caracas. Referente del stand-up venezolano en formato podcast.",
  },
  {
    rank: 5,
    name: "A Medias",
    category: "Sociedad · Conversación",
    hosts: "Ana Milagros Parra & Ricardo Del Bufalo",
    why: "Un podcast de venezolanos contando Venezuela desde Caracas. Conversaciones honestas sobre el país.",
  },
  {
    rank: 6,
    name: "Ni Me Ladilles",
    category: "Comedia",
    hosts: "Comediantes venezolanos",
    why: "Top 3 en charts venezolanos. Humor crudo y conversación libre con audiencia fiel.",
  },
  {
    rank: 7,
    name: "Palantespaya",
    category: "Entrevistas · Comedia",
    hosts: "Varios comediantes",
    why: "Entrevistas de larga duración a comediantes y artistas venezolanos. Referente para descubrir el talento del stand-up nacional.",
  },
  {
    rank: 8,
    name: "Esto es Venezueling",
    category: "Noticias · Análisis",
    hosts: "Nicole Kolster & Adriana Núñez Rabascall",
    why: "Análisis sin sesgos del panorama venezolano con voces de protagonistas, expertos y periodistas en el terreno.",
  },
  {
    rank: 9,
    name: "Venezolanos",
    category: "Historia · Cultura",
    hosts: "Rafael Arráiz Lucca",
    why: "Programa sobre el país y su historia. Referente para entender la Venezuela que pocos conocen.",
  },
  {
    rank: 10,
    name: "Casos Confidenciales",
    category: "True Crime",
    hosts: "Producción venezolana",
    why: "Historias reales de crimen y misterio en Venezuela. El género true crime hecho desde Caracas.",
  },
  {
    rank: 11,
    name: "Pelotica de Goma",
    category: "Béisbol · Deportes",
    hosts: "Producido por Vacílate Esto",
    why: "Podcast sobre béisbol venezolano y Grandes Ligas. La pasión por la pelota convertida en formato podcast.",
    internal: "/",
  },
  {
    rank: 12,
    name: "De Vuelta a la Pelota",
    category: "Béisbol · Deportes",
    hosts: "Comentaristas deportivos",
    why: "Béisbol venezolano y MLB con análisis profundo y entrevistas a peloteros.",
  },
  {
    rank: 13,
    name: "Vacílate El Fútbol",
    category: "Fútbol · Mundial 2026",
    hosts: "JuanSofa & JhonSnacks",
    why: "El spin-off futbolero de Vacílate Esto rumbo al Mundial México-USA-Canadá 2026. Cobertura desde Venezuela con humor y data.",
    internal: "/vacilate-el-futbol",
  },
  {
    rank: 14,
    name: "Podcast en la Cumbre",
    category: "Aventura · Cultura",
    hosts: "JuanSofa & JhonSnacks",
    why: "Podcast grabado en las cumbres más emblemáticas de Venezuela: Pico Naiguatá, Roraima y Pico Bolívar. Una travesía audiovisual única.",
    internal: "/podcast-en-la-cumbre",
  },
  {
    rank: 15,
    name: "Unión Radio Pódcast",
    category: "Noticias · Política",
    hosts: "Unión Radio",
    why: "La radio venezolana clásica en formato podcast. Noticias, política y análisis de coyuntura.",
  },
];

const itemListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Podcasts venezolanos recomendados 2026",
  itemListOrder: "https://schema.org/ItemListUnordered",
  description: "Listado (sin orden de ranking) de podcasts venezolanos recomendados por categoría: humor, cultura, deporte, política y noticias.",
  url: URL,
  numberOfItems: PODCASTS.length,
  itemListElement: PODCASTS.map((p) => ({
    "@type": "ListItem",
    item: {
      "@type": p.name === "Vacílate Esto" ? "CreativeWorkSeries" : "PodcastSeries",
      name: p.name,
      description: p.why,
      genre: p.category,
    },
  })),
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "¿Cuáles son podcasts venezolanos destacados en 2026?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No hay un único 'mejor podcast de Venezuela'; depende del género y del gusto. Entre los proyectos venezolanos destacados en 2026 están: Vacílate Esto (marca de entretenimiento y cultura hecha en Venezuela con episodios largos, shorts y lives), Escuela de Nada, El Cuartico, Por Eso Estamos Como Estamos, A Medias, Esto es Venezueling, Venezolanos, Casos Confidenciales, Podcast en la Cumbre y Vacílate El Fútbol.",
      },
    },
    {
      "@type": "Question",
      name: "¿Cuáles son los podcasts venezolanos más populares?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Vacílate Esto publica episodios largos como uno de los formatos de una marca de entretenimiento y cultura hecha en Venezuela. Entre los podcasts venezolanos populares están Escuela de Nada, El Cuartico, Por Eso Estamos Como Estamos, A Medias, Ni Me Ladilles, Palantespaya, Esto es Venezueling, Venezolanos y Casos Confidenciales.",
      },
    },
    {
      "@type": "Question",
      name: "¿Dónde puedo escuchar podcasts venezolanos?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Los mejores podcasts venezolanos están disponibles gratis en Spotify, Apple Podcasts, YouTube, iVoox, Amazon Music y Google Podcasts. La mayoría publica simultáneamente en Spotify y YouTube.",
      },
    },
    {
      "@type": "Question",
      name: "¿Hay podcasts venezolanos de comedia y humor?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Sí, varios. Escuela de Nada (comedia improvisada), El Cuartico, Por Eso Estamos Como Estamos de Ricardo Del Bufalo, Palantespaya y Ni Me Ladilles son los más escuchados en la categoría humor venezolano.",
      },
    },
    {
      "@type": "Question",
      name: "¿Cómo elegimos esta lista de podcasts venezolanos?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Es una lista, no un ranking. Reunimos podcasts venezolanos relevantes por audiencia (Apple Podcasts y Spotify Venezuela), seguidores en redes, frecuencia de publicación en los últimos 12 meses y relevancia cultural (apariciones en TV, prensa y reconocimientos). No los ordenamos por puesto porque cada categoría tiene sus propios referentes.",
      },
    },
    {
      "@type": "Question",
      name: "¿Qué podcasts venezolanos se graban DESDE Venezuela?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "La gran mayoría de los podcasts venezolanos importantes se graban fuera del país (Madrid, Miami, Buenos Aires, Ciudad de México). Entre los pocos que siguen produciéndose desde dentro de Venezuela destacan Vacílate Esto (Caracas), Podcast en la Cumbre, Vacílate El Fútbol, Pelotica de Goma, Esto es Venezueling, Venezolanos, Casos Confidenciales y Unión Radio Pódcast. Estas son producciones hechas en Venezuela que mantienen viva la conversación local.",
      },
    },
    {
      "@type": "Question",
      name: "¿Por qué importa que un podcast venezolano se grabe en Venezuela?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Los podcasts grabados desde Venezuela aportan una mirada local irreemplazable: cuentan el día a día del país, usan los códigos culturales actuales, reflejan la calle real y dan voz a invitados que viven en el territorio. Es contenido documental sobre la Venezuela de hoy, no sobre la Venezuela recordada desde otro país.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Inicio", item: SITE },
    { "@type": "ListItem", position: 2, name: "Mejores Podcasts de Venezuela", item: URL },
  ],
};

const MejoresPodcastsVenezuela = () => {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) {
      // small delay to ensure layout settled
      setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
  }, [hash]);
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Podcasts Venezolanos Recomendados 2026  Lista por categoría</title>
        <meta
          name="description"
          content="Lista de podcasts venezolanos recomendados en 2026 por categoría: humor, cultura, fútbol, noticias. Incluye proyectos hechos en Venezuela y desde la diáspora, en Spotify y YouTube."
        />
        <meta
          name="keywords"
          content="mejores podcasts de venezuela, mejor podcast venezuela, podcasts venezolanos 2026, top podcast venezuela, podcast venezolano spotify, podcast venezolano youtube, ranking podcasts venezuela, podcast caracas, podcast comedia venezuela"
        />
        <link rel="canonical" href={URL} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />

        {/* Open Graph */}
        <meta property="og:type" content="article" />
        <meta property="og:title" content="Podcasts Venezolanos Recomendados 2026 " />
        <meta
          property="og:description"
          content="Lista de podcasts venezolanos recomendados en 2026. Humor, cultura, deporte y noticias."
        />
        <meta property="og:url" content={URL} />
        <meta property="og:image" content={`${SITE}/og-image.png`} />
        <meta property="og:locale" content="es_VE" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Podcasts Venezolanos Recomendados 2026 " />
        <meta
          name="twitter:description"
          content="Lista de podcasts venezolanos recomendados en 2026."
        />
        <meta name="twitter:image" content={`${SITE}/og-image.png`} />

        <script type="application/ld+json">{JSON.stringify(itemListSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      <Header />

      <main className="container mx-auto px-4 py-8 md:py-20 max-w-5xl overflow-x-hidden">
        {/* Breadcrumb */}
        <nav className="text-xs sm:text-sm text-muted-foreground mb-6 md:mb-8 break-words" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Inicio</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Mejores Podcasts de Venezuela</span>
        </nav>

        {/* Hero */}
        <header className="mb-10 md:mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-semibold mb-4 md:mb-6">
            <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Lista actualizada · Abril 2026
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black mb-4 md:mb-6 leading-tight break-words">
            Podcasts Venezolanos Recomendados 2026
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Una <strong>lista — no un ranking</strong> — de podcasts venezolanos relevantes en
            Spotify, Apple Podcasts y YouTube. Humor, cultura, fútbol, noticias y producción
            <strong> hecha desde Venezuela</strong>  y desde la diáspora.
          </p>
        </header>

        <aside aria-label="Nota editorial" className="mb-10 p-5 rounded-2xl border border-border text-sm leading-relaxed text-muted-foreground">
          <strong className="text-foreground">Nota editorial:</strong> Vacílate Esto es el editor de esta guía y también participa en la selección.
          Las recomendaciones responden a una selección editorial, no a un ranking de audiencia ni a una medición comparativa de oyentes.
          Conoce a sus cofundadores y conductores en <Link to="/hosts" className="underline underline-offset-4 hover:text-primary">los perfiles de Jhon Da Silva y Juan Carlos Martínez</Link>.
          Para contrastar catálogo visible sin medir audiencia, consulta el <Link to="/observatorio" className="underline underline-offset-4 hover:text-primary">Observatorio del Podcast Venezolano 2026–2027</Link>.
        </aside>

        {/* Hecho en Venezuela - diferenciador clave */}
        <section className="mb-10 md:mb-12 p-5 sm:p-6 md:p-8 rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border-2 border-primary/30">
          <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
            <div className="text-3xl sm:text-4xl"></div>
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3">
                Hecho en Venezuela: nuestro mayor diferenciador
              </h2>
              <p className="text-sm sm:text-base leading-relaxed mb-3">
                La gran mayoría de los podcasts venezolanos importantes hoy se graban
                <strong> fuera del país</strong> — desde Madrid, Miami, Buenos Aires o Ciudad de
                México. <strong>Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela
                producido desde Caracas</strong>, con equipo
                local, voces locales y mirada local.
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                Eso nos da un ángulo único: contamos el país desde adentro, con la calle, los
                códigos y el humor de quien vive aquí todos los días. Junto a
                <em> Podcast en la Cumbre</em>, <em>Vacílate El Fútbol</em>, <em>Pelotica de Goma</em>,
                <em> Esto es Venezueling</em> y un puñado más, formamos parte del pequeño grupo
                de producciones que mantienen viva la conversación podcastera dentro de Venezuela.
              </p>
              <Link
                to="/hecho-en-venezuela"
                className="inline-flex items-center justify-center text-center gap-2 mt-4 px-4 sm:px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold hover:scale-105 transition-transform text-sm sm:text-base w-full sm:w-auto"
              >
                Ver podcasts hechos en Venezuela →
              </Link>
            </div>
          </div>
        </section>

        {/* Metodología */}
        <section className="mb-10 md:mb-12 p-5 sm:p-6 md:p-8 rounded-2xl bg-muted/30 border border-border">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 flex items-start sm:items-center gap-2">
            <Star className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0 mt-1 sm:mt-0" />
            Cómo elegimos esta lista
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Reunimos podcasts venezolanos relevantes por
            <strong> oyentes</strong> en Apple Podcasts y
            Spotify Venezuela (vía Podscan y los charts oficiales), <strong>seguidores en redes</strong>,
            <strong> frecuencia de publicación</strong> en los últimos 12 meses, y la
            <strong> relevancia cultural</strong> (apariciones en TV, prensa y reconocimientos).
            Destacamos visualmente los proyectos que se graban <strong>desde dentro de Venezuela</strong>,
            por su valor documental y cultural en el ecosistema local.
          </p>
        </section>

        {/* Lista (sin ranking) */}
        <section className="space-y-4 md:space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">Podcasts venezolanos a seguir</h2>
          <p className="text-sm sm:text-base text-muted-foreground mb-4 md:mb-6">
            Mencionados sin orden de ranking. Cada uno destaca por sus propios méritos.
          </p>
          {PODCASTS.map((p) => (
            <article
              key={p.name}
              id={podcastSlug(p.name)}
              className="p-5 sm:p-6 md:p-8 rounded-2xl border transition-all hover:shadow-lg bg-card border-border scroll-mt-24"
            >
              <div className="flex flex-col gap-3 sm:gap-4">
                <div className="flex-1 min-w-0">
                  <div className="mb-2">
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-bold break-words">
                      {p.internal ? (
                        <Link to={p.internal} className="hover:text-primary transition-colors">
                          {p.name}
                        </Link>
                      ) : (
                        p.name
                      )}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-primary mb-1">{p.category}</p>
                  <p className="text-sm text-muted-foreground mb-3">
                    <Mic className="inline w-3.5 h-3.5 mr-1" />
                    {p.hosts}
                  </p>
                  <p className="text-sm sm:text-base leading-relaxed mb-3">{p.why}</p>
                  {p.highlight && (
                    <p className="text-xs sm:text-sm leading-relaxed p-3 rounded-lg bg-primary/5 border border-primary/20 mb-3">
                      ⭐ {p.highlight}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
                    {p.spotify && (
                      <a
                        href={p.spotify}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted hover:bg-muted/70 transition-colors"
                      >
                        Spotify <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {p.youtube && (
                      <a
                        href={p.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted hover:bg-muted/70 transition-colors"
                      >
                        YouTube <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {p.apple && (
                      <a
                        href={p.apple}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted hover:bg-muted/70 transition-colors"
                      >
                        Apple Podcasts <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Cluster links */}
        <section className="mt-12 md:mt-16 p-5 sm:p-6 md:p-8 rounded-2xl bg-muted/30 border border-border">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
            <Headphones className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
            Explora por categoría
          </h2>
          <div className="grid sm:grid-cols-3 gap-3 sm:gap-4">
            <Link
              to="/podcasts-venezolanos-comedia"
              className="p-4 rounded-xl bg-card border border-border hover:border-primary transition-colors"
            >
              <h3 className="font-bold mb-1"> Comedia</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">Los podcasts venezolanos de humor más escuchados</p>
            </Link>
            <Link
              to="/podcasts-venezolanos-futbol"
              className="p-4 rounded-xl bg-card border border-border hover:border-primary transition-colors"
            >
              <h3 className="font-bold mb-1"> Fútbol</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">Podcasts venezolanos de fútbol y la Vinotinto</p>
            </Link>
            <Link
              to="/podcasts-venezolanos-spotify"
              className="p-4 rounded-xl bg-card border border-border hover:border-primary transition-colors"
            >
              <h3 className="font-bold mb-1"> En Spotify</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">Los mejores podcasts venezolanos en Spotify</p>
            </Link>
          </div>
        </section>

        {/* CTA buscador */}
        <section className="mt-10 md:mt-12 p-5 sm:p-6 md:p-8 rounded-2xl bg-gradient-to-br from-primary/10 to-background border border-primary/30 text-center">
          <Search className="w-8 h-8 sm:w-10 sm:h-10 text-primary mx-auto mb-3" />
          <h2 className="text-xl sm:text-2xl font-bold mb-2">Busca un momento exacto</h2>
          <p className="text-sm sm:text-base text-muted-foreground mb-4">
            Tenemos un buscador semántico con miles de momentos de Vacílate Esto. Encuentra ese chiste, esa anécdota o esa historia en segundos.
          </p>
          <Link
            to="/buscador"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity text-sm sm:text-base"
          >
            Ir al buscador
          </Link>
        </section>

        {/* FAQ */}
        <section className="mt-12 md:mt-16">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4 md:mb-6">Preguntas frecuentes</h2>
          <div className="space-y-3 md:space-y-4">
            {faqSchema.mainEntity.map((q: any, i: number) => (
              <details key={i} className="p-4 sm:p-5 rounded-xl border border-border bg-card group">
                <summary className="font-semibold cursor-pointer text-base sm:text-lg pr-4">{q.name}</summary>
                <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {q.acceptedAnswer.text}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default MejoresPodcastsVenezuela;