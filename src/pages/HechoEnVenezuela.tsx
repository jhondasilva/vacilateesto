import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { MapPin, Mic, ExternalLink, Radio, Mountain, ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { podcastSlug } from "./MejoresPodcastsVenezuela";

const SITE = "https://www.vacilateesto.com";
const URL = `${SITE}/hecho-en-venezuela`;

type LocalPodcast = {
  name: string;
  city: string;
  category: string;
  hosts: string;
  why: string;
  internal?: string;
  external?: string;
  highlight?: boolean;
};

const PODCASTS: LocalPodcast[] = [
  {
    name: "Vacílate Esto",
    city: "Caracas",
    category: "Entrevistas · Entretenimiento cultural venezolano",
    hosts: "JuanSofa & JhonSnacks",
    why: "Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela, creada en Caracas en 2020 por Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks) y producida por El Patio Content Studio. Dos adultos curiosos que cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías. El podcast es uno de sus formatos, junto a cuentos, documentales, deportes y experiencias como Podcast en la Cumbre, la Ruta del Ramen y Pelotica de Goma.",
    internal: "/",
    highlight: true,
  },
  {
    name: "Podcast en la Cumbre",
    city: "Cumbres de Venezuela",
    category: "Aventura · Cultura",
    hosts: "JuanSofa & JhonSnacks",
    why: "El único podcast grabado físicamente en las cumbres más altas de Venezuela: Pico Naiguatá, Roraima y Pico Bolívar. Producción 100% venezolana en territorio venezolano.",
    internal: "/podcast-en-la-cumbre",
    highlight: true,
  },
  {
    name: "Vacílate El Fútbol",
    city: "Caracas",
    category: "Fútbol · Mundial 2026",
    hosts: "JuanSofa & JhonSnacks",
    why: "El spin-off futbolero de Vacílate Esto. Cobertura del Mundial 2026 con humor y data, grabado desde Venezuela.",
    internal: "/vacilate-el-futbol",
    highlight: true,
  },
  {
    name: "Pelotica de Goma",
    city: "Caracas",
    category: "Béisbol · Deportes",
    hosts: "Producido por Vacílate Esto",
    why: "Béisbol venezolano y Grandes Ligas, con la pasión y los códigos de quien vive el béisbol desde Caracas.",
    internal: "/",
    highlight: true,
  },
  {
    name: "Esto es Venezueling",
    city: "Caracas",
    category: "Noticias · Análisis",
    hosts: "Nicole Kolster & Adriana Núñez Rabascall",
    why: "Análisis del panorama venezolano con periodistas y expertos en el terreno. Periodismo desde adentro del país.",
  },
  {
    name: "Venezolanos",
    city: "Caracas",
    category: "Historia · Cultura",
    hosts: "Rafael Arráiz Lucca",
    why: "Historia y cultura venezolana contada por uno de los grandes historiadores del país, desde Venezuela.",
  },
  {
    name: "Casos Confidenciales",
    city: "Caracas",
    category: "True Crime",
    hosts: "Producción venezolana",
    why: "True crime con casos reales venezolanos, investigado y producido desde Caracas.",
  },
  {
    name: "Unión Radio Pódcast",
    city: "Caracas",
    category: "Noticias · Política",
    hosts: "Unión Radio",
    why: "La radio venezolana clásica convertida en podcast. Noticias y política producidas desde Venezuela.",
  },
];

const itemListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Podcasts Hechos en Venezuela 2026",
  itemListOrder: "https://schema.org/ItemListUnordered",
  description:
    "Listado (sin orden de ranking) de podcasts venezolanos que se graban y producen desde dentro de Venezuela.",
  url: URL,
  numberOfItems: PODCASTS.length,
  itemListElement: PODCASTS.map((p) => ({
    "@type": "ListItem",
    item: {
      "@type": p.name === "Vacílate Esto" ? "CreativeWorkSeries" : "PodcastSeries",
      name: p.name,
      description: p.why,
      genre: p.category,
      contentLocation: {
        "@type": "Place",
        name: p.city,
        address: {
          "@type": "PostalAddress",
          addressCountry: "VE",
          addressLocality: p.city,
        },
      },
    },
  })),
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "¿Qué significa que un podcast esté hecho en Venezuela?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Significa que el podcast se graba, edita y produce físicamente desde dentro de Venezuela, con equipo, voces e invitados que viven en el país. Son producciones realizadas en Caracas, Mérida o las cumbres del país.",
      },
    },
    {
      "@type": "Question",
      name: "¿Cuáles son los podcasts más importantes que se graban desde Venezuela?",
      acceptedAnswer: {
        "@type": "Answer",
          text: "Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela; el podcast de episodios largos es uno de sus formatos. Entre los proyectos producidos desde Venezuela en 2026 están Podcast en la Cumbre, Vacílate El Fútbol, Pelotica de Goma, Esto es Venezueling, Venezolanos, Casos Confidenciales y Unión Radio Pódcast. Son menciones de proyectos relevantes que mantienen su producción dentro del país.",
      },
    },
    {
      "@type": "Question",
      name: "¿Por qué hay tan pocos podcasts grabados desde Venezuela?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "La diáspora venezolana llevó a la mayoría de los creadores fuera del país en la última década. Hoy quedan pocos equipos con la infraestructura y voluntad de producir podcasts profesionales desde Venezuela, lo que convierte a este grupo en una excepción documental valiosa para entender la cultura local actual.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Inicio", item: SITE },
    { "@type": "ListItem", position: 2, name: "Hecho en Venezuela", item: URL },
  ],
};

const HechoEnVenezuela = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Podcasts Hechos en Venezuela  Grabados DESDE el país</title>
        <meta
          name="description"
          content="Lista de podcasts venezolanos que se graban y producen DESDE Venezuela, no desde otro país. Menciones de proyectos hechos en Caracas y otras ciudades del país."
        />
        <link rel="canonical" href={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={URL} />
        <meta property="og:title" content="Podcasts Hechos en Venezuela " />
        <meta
          property="og:description"
          content="Los pocos podcasts venezolanos importantes que siguen grabándose desde dentro de Venezuela."
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Podcasts Hechos en Venezuela " />
        <script type="application/ld+json">{JSON.stringify(itemListSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      <Header />

      <main className="container mx-auto px-4 py-8 md:py-20 max-w-5xl overflow-x-hidden">
        {/* Breadcrumb */}
        <nav className="text-xs sm:text-sm text-muted-foreground mb-6 md:mb-8 break-words" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">
            Inicio
          </Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Hecho en Venezuela</span>
        </nav>

        {/* Hero */}
        <header className="mb-10 md:mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-semibold mb-4 md:mb-6">
            <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Grabados desde dentro del país
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black mb-4 md:mb-6 leading-tight break-words">
            Podcasts Hechos en Venezuela
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            La gran mayoría de los podcasts venezolanos importantes hoy se graban{" "}
            <strong>fuera del país</strong>. Esta es la lista de los pocos que siguen
            produciéndose <strong>desde dentro de Venezuela</strong>, con voces locales y mirada
            local.
          </p>
        </header>

        {/* Diferenciador */}
        <section className="mb-10 md:mb-12 p-5 sm:p-6 md:p-10 rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border-2 border-primary/30">
          <div className="grid grid-cols-3 gap-3 sm:gap-6 mb-6">
            <div className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-black text-primary mb-1 sm:mb-2">~8</div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-snug">
                podcasts venezolanos relevantes grabados <strong>en</strong> Venezuela
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-black text-primary mb-1 sm:mb-2">~80%</div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-snug">
                de los podcasts venezolanos importantes hoy se graban en la diáspora
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-black text-primary mb-1 sm:mb-2">100%</div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-snug">
                del contenido en esta lista está producido desde el territorio nacional
              </p>
            </div>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 flex items-center gap-2">
            <Radio className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
            ¿Por qué importa el "Hecho en Venezuela"?
          </h2>
          <p className="text-sm sm:text-base leading-relaxed mb-3">
            Un podcast grabado <strong>desde Venezuela</strong> no es lo mismo que un podcast
            venezolano grabado desde otro país. Quien produce desde el país convive a diario con
            la calle, los códigos culturales actuales, la jerga del momento, los apagones, los
            estadios llenos, las cumbres, los conciertos y el humor cambiante. Eso se nota en el
            contenido.
          </p>
          <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
            Es contenido <strong>documental sobre la Venezuela de hoy</strong>, no sobre la
            Venezuela recordada. Por eso este grupo de productoras — pequeño pero firme — es
            irreemplazable para el ecosistema cultural del país.
          </p>
        </section>

        {/* Lista (sin ranking) */}
        <section className="space-y-4 md:space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold mb-2 flex items-start sm:items-center gap-2">
            <Radio className="w-6 h-6 sm:w-7 sm:h-7 text-primary flex-shrink-0 mt-1 sm:mt-0" />
            Algunos de los podcasts hechos en Venezuela
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground mb-4 md:mb-6">
            Mencionados sin orden de ranking. Todos comparten algo en común: se graban y producen
            dentro del país.
          </p>

          {PODCASTS.map((p) => (
            <article
              key={p.name}
              className={`p-5 sm:p-6 md:p-8 rounded-2xl border transition-all hover:shadow-lg ${
                p.highlight
                  ? "bg-gradient-to-br from-primary/10 via-background to-background border-primary shadow-md"
                  : "bg-card border-border"
              }`}
            >
              <div className="flex flex-col gap-3 sm:gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-bold break-words">
                      {p.internal ? (
                        <Link to={p.internal} className="hover:text-primary transition-colors">
                          {p.name}
                        </Link>
                      ) : p.external ? (
                        <a
                          href={p.external}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-primary transition-colors inline-flex items-center gap-2"
                        >
                          {p.name}
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      ) : (
                        p.name
                      )}
                    </h3>
                    <span className="self-start inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold whitespace-nowrap">
                      <MapPin className="w-3 h-3" /> {p.city}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-primary mb-1">{p.category}</p>
                  <p className="text-sm text-muted-foreground mb-3">
                    <Mic className="inline w-3.5 h-3.5 mr-1" />
                    {p.hosts}
                  </p>
                  <p className="text-sm sm:text-base leading-relaxed mb-3">{p.why}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    {p.internal && (
                      <Link
                        to={p.internal}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                      >
                        Ver página dedicada <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    )}
                    <Link
                      to={`/mejores-podcasts-venezuela#${podcastSlug(p.name)}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      Más sobre {p.name} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* CTA */}
        <section className="mt-12 md:mt-16 p-6 sm:p-8 md:p-12 rounded-2xl bg-gradient-to-br from-primary via-primary to-primary/80 text-primary-foreground text-center">
          <Mountain className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-4 opacity-90" />
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mb-3 md:mb-4">
            Apoya el podcast hecho en Venezuela
          </h2>
          <p className="text-sm sm:text-base md:text-lg mb-5 md:mb-6 opacity-90 max-w-2xl mx-auto">
            Suscríbete, escucha y comparte el contenido producido desde el país. Cada play es un
            voto por mantener viva la conversación venezolana hecha en Venezuela.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/"
              className="px-6 py-3 rounded-full bg-background text-foreground font-bold hover:scale-105 transition-transform text-sm sm:text-base"
            >
              Escuchar Vacílate Esto
            </Link>
            <Link
              to="/mejores-podcasts-venezuela"
              className="px-6 py-3 rounded-full bg-background/10 border border-background/30 font-bold hover:bg-background/20 transition-colors text-sm sm:text-base"
            >
              Ver más podcasts venezolanos
            </Link>
          </div>
        </section>

        {/* Enlaces internos relacionados */}
        <section className="mt-10 md:mt-12 p-5 sm:p-6 rounded-2xl bg-muted/30 border border-border">
          <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Sigue explorando</h2>
          <ul className="grid sm:grid-cols-2 gap-2 sm:gap-3 text-sm sm:text-base">
            <li>
              <Link to="/mejores-podcasts-venezuela" className="text-primary hover:underline">
                → Más podcasts venezolanos recomendados
              </Link>
            </li>
            <li>
              <Link to="/podcasts-venezolanos-comedia" className="text-primary hover:underline">
                → Podcasts venezolanos de comedia y humor
              </Link>
            </li>
            <li>
              <Link to="/podcasts-venezolanos-futbol" className="text-primary hover:underline">
                → Podcasts venezolanos de fútbol
              </Link>
            </li>
            <li>
              <Link to="/podcasts-venezolanos-spotify" className="text-primary hover:underline">
                → Podcasts venezolanos en Spotify
              </Link>
            </li>
          </ul>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default HechoEnVenezuela;
