import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StickerHeader from "@/components/StickerHeader";
import ArchiveLinks from "@/components/ArchiveLinks";
import { CIMA_2026 } from "@/data/cima2026";
import { Trophy, Download, Mail, ArrowLeft, Star, Award, ExternalLink } from "lucide-react";

const PDF = "/press/Nota_de_Prensa_FIAP_2026.pdf";

const FINALISTS = [
  {
    discipline: "Producción",
    category: "Técnicas de Producción de Contenidos",
    project: "Streaming from the Lost World",
    result: "Sol de Bronce",
  },
  {
    discipline: "Formatos",
    category: "Mejor estrategia de lanzamiento de programa",
    project: "Walking Ads Above the Algorithm",
    result: "Sol de Bronce",
  },
  {
    discipline: "Producción",
    category: "Técnicas de Producción — Promoción de Broadcast",
    project: "Walking Ads Above the Algorithm",
    result: "Sol de Bronce",
  },
  {
    discipline: "Formatos",
    category: "Evento en Vivo o Híbrido",
    project: "Pelotica de Goma: The Legacy",
    result: "Mención de Honor · Shortlist",
  },
  {
    discipline: "Formatos",
    category: "Contenido con mejor estrategia digital",
    project: "Walking Ads Above the Algorithm",
    result: "Sol de Bronce",
  },
];

const CIMA_SHORTLIST = [
  { category: "Contenido para Plataformas Digitales", project: "Walking Ads Above the Algorithm" },
  { category: "Campaña en Plataformas Digitales", project: "Walking Ads Above the Algorithm" },
  { category: "Contenido de Campaña Generada con IA", project: "The Soul of Slang: The Efficiency of Immortality" },
  { category: "Experiencia Figital", project: "Movilnet en Pelotica de Goma" },
  { category: "Plataforma de Streaming de Medios", project: "Streaming from the Lost World" },
  { category: "Podcast", project: "Podcast en la Cumbre" },
  { category: "Premio Ápice", project: "Pelotica de Goma: The Legacy" },
  { category: "Creativo del Año", project: "Jhon da Silva" },
];

const CANNES_OFFICIAL = "https://www.lovethework.com/en/awards/results/cannes-lions?entry_type_id=35&year=2025";
const CANNES_PRESS = [
  {
    outlet: "PRODU",
    title: "Venezuela obtiene un león con Saving Pelotica de Goma",
    href: "https://www.produ.com/especiales/festival-de-cannes-lions-2025/noticias/venezuela-se-alza-en-cannes-con-un-leon-de-plata-para-saving-pelotica-de-goma-que-celebra-la-cultura-del-deporte-en-latam/",
  },
  {
    outlet: "PRODU",
    title: "Venezuela, Colombia, Argentina y México destacan con fútbol, legado y cultura de hinchas en Entertainment Lions for Sport",
    href: "https://www.produ.com/especiales/festival-de-cannes-lions-2025/noticias/latinoamerica-se-impone-en-entertainment-lions-for-sport/?newsletter=910320",
  },
];
const CLIO_RESULTS = [
  {
    medal: "Oro",
    category: "Branded Entertainment/Content, Partnerships & Sponsorships",
    href: "https://clios.com/winners-gallery/details/198505",
  },
  {
    medal: "Bronce",
    category: "Saving Pelotica de Goma",
    href: "https://clios.com/winners-gallery/details?id=198502",
  },
];
const extLink = "underline decoration-2 underline-offset-2 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";

const CONTACTS = [
  { name: "Andreína Ascensión", role: "Dirección de producción", email: "andreina.ascension@hacemosloquenosgusta.com" },
  { name: "Estrella Rodríguez", role: "Coordinadora de producción", email: "estrella.rodriguez@hacemosloquenosgusta.com" },
];

const Premios = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    headline: "Premios y reconocimientos de Vacílate Esto: Cannes Lions, FIAP y CIMA",
    description:
      "León de Plata en Cannes Lions 2025 para Saving Pelotica de Goma, cuatro Soles de Bronce FIAP 2026 y cuatro Premios CIMA 2026, con premios y finalistas por separado.",
    datePublished: "2026-10-02",
    dateModified: "2026-12-19",
    inLanguage: "es-VE",
    author: { "@type": "Organization", name: "Vacílate Esto" },
    publisher: { "@type": "Organization", name: "Vacílate Esto" },
    about: "Cannes Lions 2025 · FIAP 2026 · Premios CIMA 2026 · El Dorado · Effie Latam",
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Premios y reconocimientos de Vacílate Esto: Cannes Lions, FIAP y CIMA</title>
        <meta
          name="description"
          content="León de Plata en Cannes Lions 2025 para Saving Pelotica de Goma, cuatro Soles de Bronce FIAP 2026 y cuatro Premios CIMA 2026, con premios y finalistas por separado."
        />
        <link rel="canonical" href="https://www.vacilateesto.com/premios" />
        <meta property="og:type" content="article" />
        <meta property="og:title" content="Premios y reconocimientos de Vacílate Esto: Cannes Lions, FIAP y CIMA" />
        <meta
          property="og:description"
          content="León de Plata en Cannes Lions 2025 para Saving Pelotica de Goma, cuatro Soles de Bronce FIAP 2026 y cuatro Premios CIMA 2026, con premios y finalistas por separado."
        />
        <meta property="og:url" content="https://www.vacilateesto.com/premios" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Premios y reconocimientos de Vacílate Esto: Cannes Lions, FIAP y CIMA" />
        <meta name="twitter:description" content="León de Plata en Cannes Lions 2025 para Saving Pelotica de Goma, cuatro Soles de Bronce FIAP 2026 y cuatro Premios CIMA 2026, con premios y finalistas por separado." />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <Header />

      <main>
        {/* Hero */}
        <section className="py-14 sm:py-20 bg-foreground text-background border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-4xl">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-display font-black text-[10px] uppercase tracking-widest text-background/70 hover:text-primary mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Inicio
            </Link>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground border-2 border-background rounded-full mb-6 rotate-[-2deg]">
              <Trophy className="w-4 h-4" />
              <span className="font-display font-black text-xs uppercase tracking-widest">Cannes Lions · FIAP · CIMA</span>
            </div>
            <h1 className="font-display font-black text-3xl sm:text-5xl md:text-6xl tracking-[-0.04em] leading-[0.92]">
              Premios y <span className="italic text-primary">reconocimientos</span>
            </h1>
            <p className="font-body text-background/80 text-base sm:text-lg leading-relaxed mt-6">
              <strong className="text-primary">Saving Pelotica de Goma</strong> recibió un León de Plata en Entertainment Lions for Sport de Cannes Lions 2025. En FIAP 2026,{" "}
              <strong className="text-primary">Walking Ads Above the Algorithm</strong> obtuvo tres Soles de Bronce y{" "}
              <strong className="text-primary">Streaming from the Lost World</strong> uno. Los casos son de Vacílate Esto. Además, los Premios CIMA 2026 reconocieron a Vacílate Esto, a Movilnet en Pelotica de Goma y a Jhon Da Silva en las cuatro categorías detalladas abajo.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <a
                href={PDF}
                download
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-sm uppercase tracking-widest hover:-translate-y-0.5 transition-transform"
              >
                <Download className="w-4 h-4" /> Nota histórica de finalistas (PDF)
              </a>
              <Link
                to="/media-kit"
                className="inline-flex items-center gap-2 px-6 py-3 bg-background text-foreground border-2 border-background rounded-full font-display font-black text-sm uppercase tracking-widest hover:-translate-y-0.5 transition-transform"
              >
                <Award className="w-4 h-4" /> Ver Media Kit
              </Link>
            </div>
          </div>
        </section>

        {/* Cannes Lions 2025 */}
        <section aria-labelledby="cannes-2025" className="py-14 sm:py-20 bg-primary text-primary-foreground border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div>
              <p className="font-display font-black text-xs uppercase tracking-widest">Premio · Cannes Lions 2025</p>
              <h2 id="cannes-2025" className="font-display font-black text-4xl sm:text-6xl tracking-[-0.04em] leading-[0.92] mt-4">
                Saving Pelotica de Goma
              </h2>
              <p className="font-display font-black text-xl sm:text-2xl mt-4">León de Plata · Entertainment Lions for Sport</p>
              <p className="font-body text-base sm:text-lg leading-relaxed mt-5 max-w-xl">
                Un caso de Vacílate Esto sobre la pelotica de goma, el juego de calle venezolano. La secuencia completa
                está en la{" "}
                <Link to="/historia#2025-cannes" className="underline decoration-2 underline-offset-2">cronología</Link>.
              </p>
            </div>
            <div className="bg-background text-foreground border-4 border-foreground rounded-2xl p-6 shadow-[6px_6px_0_hsl(var(--foreground))]">
              <h3 className="font-display font-black text-xs uppercase tracking-widest text-primary">Fuente oficial</h3>
              <p className="font-body text-sm sm:text-base mt-2">
                <a href={CANNES_OFFICIAL} target="_blank" rel="noopener noreferrer" className={extLink}>
                  Resultados de Cannes Lions 2025 · Entertainment Lions for Sport, en Love the Work
                </a>
              </p>
              <h3 className="font-display font-black text-xs uppercase tracking-widest text-primary mt-6">Cobertura</h3>
              <ul className="mt-2 grid gap-3 font-body text-sm sm:text-base">
                {CANNES_PRESS.map((n) => (
                  <li key={n.href}>
                    <span className="font-semibold">{n.outlet}:</span>{" "}
                    <a href={n.href} target="_blank" rel="noopener noreferrer" className={extLink}>
                      {n.title}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="font-body text-sm text-muted-foreground mt-5">
                Más notas en la <Link to="/prensa?tema=pelotica-festivales" className={extLink}>sala de prensa</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* Impacto editorial del proyecto */}
        <section
          id="impacto-pelotica"
          aria-labelledby="impacto-pelotica-titulo"
          className="py-14 sm:py-20 bg-muted/30 border-b-4 border-foreground scroll-mt-24"
        >
          <div className="container mx-auto px-4 max-w-5xl grid gap-10 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <p className="font-display font-black text-xs uppercase tracking-widest text-primary">Del juego de calle al torneo</p>
              <h2 id="impacto-pelotica-titulo" className="font-display font-black text-3xl sm:text-5xl tracking-[-0.04em] leading-[0.95] mt-4">
                El impacto de Vacílate Esto en la Pelotica de Goma
              </h2>
              <p className="font-body text-base sm:text-lg text-foreground/85 leading-relaxed mt-6">
                Vacílate Esto convirtió la pelotica de goma, un juego de calle venezolano, en un torneo con reglas públicas,
                equipos seleccionados en un draft y transmisiones para seguir la competencia. <strong>Saving Pelotica de Goma</strong> documenta ese paso del juego espontáneo a una experiencia organizada.
              </p>
              <ul className="mt-6 grid gap-3 font-body text-sm sm:text-base">
                <li>
                  <a
                    href="https://eldiario.com/2024/01/25/creadores-torneo-pelotica-de-goma-vacilate-esto/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={extLink}
                  >
                    El Diario · Entrevista a los creadores del Torneo de Pelotica de Goma
                    <ExternalLink className="inline w-3.5 h-3.5 ml-1.5" aria-hidden="true" />
                    <span className="sr-only"> (pestaña nueva)</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://peloticadegoma.com/por-que-la-pelotica"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={extLink}
                  >
                    Proyecto Pelotica de Goma · Por qué la pelotica
                    <ExternalLink className="inline w-3.5 h-3.5 ml-1.5" aria-hidden="true" />
                    <span className="sr-only"> (pestaña nueva)</span>
                  </a>
                </li>
              </ul>
            </div>

            <aside className="bg-card border-4 border-foreground rounded-2xl p-6 shadow-[6px_6px_0_hsl(var(--foreground))]">
              <h3 className="font-display font-black text-xl tracking-[-0.02em]">Fuentes verificadas de Saving Pelotica de Goma</h3>
              <p className="font-body text-sm text-muted-foreground leading-relaxed mt-3">
                Estas fuentes documentan el caso y acreditan la participación de Vacílate Esto, La Web y Buentipo.
              </p>
              <ul className="mt-5 grid gap-4 font-body text-sm sm:text-base">
                <li>
                  <a
                    href="https://www.canneslions.com/awards/winners-spotlight/winners-interviews"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={extLink}
                  >
                    Cannes Lions · Winners Spotlight, entrevistas a ganadores
                    <ExternalLink className="inline w-3.5 h-3.5 ml-1.5" aria-hidden="true" />
                    <span className="sr-only"> (pestaña nueva)</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.canneslions.com/awards/jury/jhon-da-silva-229074"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={extLink}
                  >
                    Cannes Lions · Perfil oficial de Jhon Da Silva
                    <ExternalLink className="inline w-3.5 h-3.5 ml-1.5" aria-hidden="true" />
                    <span className="sr-only"> (pestaña nueva)</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.adlatina.com/publicidad/nota-ganadores"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={extLink}
                  >
                    Adlatina · Nota de ganadores
                    <ExternalLink className="inline w-3.5 h-3.5 ml-1.5" aria-hidden="true" />
                    <span className="sr-only"> (pestaña nueva)</span>
                  </a>
                </li>
              </ul>
            </aside>
          </div>
        </section>

        {/* Tabla de finalistas */}
        <section className="py-14 sm:py-20 bg-background border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <StickerHeader
              badge="Resultados FIAP 2026"
              badgeIcon={Star}
              badgeVariant="primary"
              title="4 Soles de Bronce"
              highlight="y una mención de honor"
              align="center"
            />
            <div className="grid gap-3 mt-8 sm:hidden">
              {FINALISTS.map((f) => (
                <div key={`${f.project}-${f.category}`} className="border-2 border-foreground bg-card rounded-md p-4">
                  <p className="text-xs font-display font-black uppercase text-primary mb-2">{f.result}</p>
                  <h3 className="font-display font-black text-base text-foreground leading-tight">{f.project}</h3>
                  <p className="text-sm text-foreground mt-2">{f.category}</p>
                  <p className="text-xs text-muted-foreground mt-1">{f.discipline}</p>
                </div>
              ))}
            </div>
            <div className="hidden sm:block overflow-x-auto mt-8">
              <table className="w-full bg-card rounded-2xl border-2 border-foreground sticker-shadow-foreground overflow-hidden">
                <thead className="bg-foreground text-background">
                  <tr>
                    <th className="px-4 sm:px-6 py-4 text-left text-[10px] sm:text-xs font-display font-black uppercase tracking-widest">Disciplina</th>
                    <th className="px-4 sm:px-6 py-4 text-left text-[10px] sm:text-xs font-display font-black uppercase tracking-widest">Categoría</th>
                    <th className="px-4 sm:px-6 py-4 text-left text-[10px] sm:text-xs font-display font-black uppercase tracking-widest">Proyecto</th>
                    <th className="px-4 sm:px-6 py-4 text-left text-[10px] sm:text-xs font-display font-black uppercase tracking-widest">Resultado</th>
                  </tr>
                </thead>
                <tbody>
                  {FINALISTS.map((f, idx) => (
                    <tr key={idx} className="border-t-2 border-foreground hover:bg-primary/10 transition-colors">
                      <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-muted-foreground font-medium whitespace-nowrap">{f.discipline}</td>
                      <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-foreground font-semibold">{f.category}</td>
                      <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-foreground">{f.project}</td>
                      <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-foreground font-bold">{f.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground mt-4 text-center">
              Cinco finalistas, cuatro metales: 80 % de conversión. Todos los casos son de Vacílate Esto.
            </p>
          </div>
        </section>

        {/* Resultados oficiales CIMA 2026 y nominaciones históricas */}
        <section className="py-14 sm:py-20 bg-muted/30 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <StickerHeader
              badge="Premios CIMA 2026"
              badgeIcon={Trophy}
              badgeVariant="accent"
              title="Premios CIMA 2026"
              highlight="Resultados oficiales"
              align="center"
              titleId="cima-resultados"
            />
            <p className="font-body text-sm sm:text-base text-muted-foreground text-center leading-relaxed">
              4ta edición, avalados por {CIMA_2026.endorsedBy}. Ceremonia: <time dateTime={CIMA_2026.ceremonyDate}>19 de octubre de 2026</time>, {CIMA_2026.venue}.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 mt-8" aria-labelledby="cima-resultados">
              {CIMA_2026.winners.map((item) => (
                <div key={item.category} className="bg-card rounded-md p-5 border-2 border-foreground min-w-0">
                  <p className="font-display font-black text-xs text-primary mb-2">{item.category}</p>
                  <h3 className="font-display font-black text-base sm:text-lg text-foreground leading-tight break-words">{item.project}</h3>
                  <p className="font-body text-sm text-muted-foreground mt-3 leading-relaxed">{item.attribution}</p>
                </div>
              ))}
            </div>
            <h3 className="font-display font-black text-xl sm:text-2xl text-foreground mt-12">8 nominaciones CIMA 2026 · Archivo</h3>
            <div className="grid sm:grid-cols-2 gap-4 mt-8">
              {CIMA_SHORTLIST.map((item, idx) => (
                <div
                  key={`${item.category}-${idx}`}
                  className={`bg-card rounded-2xl p-5 border-2 border-foreground ${idx % 2 === 0 ? "sticker-shadow-primary" : "sticker-shadow-accent"} hover:-translate-y-1 transition-transform`}
                >
                  <p className="font-display font-black text-[10px] uppercase tracking-widest text-primary mb-2">
                    {item.category}
                  </p>
                  <p className="font-display font-black text-base sm:text-lg text-foreground tracking-[-0.02em] leading-tight">
                    {item.project}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-6 text-center">
              Se conservan las 8 nominaciones previas de Vacílate Esto como archivo. Los premios ganados figuran en los resultados oficiales de arriba.
            </p>
          </div>
        </section>

        {/* Qué es FIAP */}
        <section className="py-14 sm:py-20 bg-muted/30 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-3xl space-y-5 font-body text-foreground/85 leading-relaxed">
            <p className="text-lg text-foreground font-semibold">
              En FIAP 2026, los casos de Vacílate Esto fueron cinco finalistas y obtuvieron cuatro Soles de Bronce
              en Producción y Formatos.
            </p>
            <p>
              <strong>Walking Ads Above the Algorithm</strong> ganó tres bronces: lanzamiento de programa, estrategia digital y promoción de broadcast.
              <strong> Streaming from the Lost World</strong> ganó uno en Técnicas de Producción de Contenidos.
              <strong> Pelotica de Goma: The Legacy</strong> recibió mención de honor / shortlist en Evento en Vivo o Híbrido.
            </p>
            <p>
              Estos reconocimientos consolidan a Vacílate Esto como una marca de entretenimiento y cultura hecha en Venezuela, con capacidad de producir formatos propios que compiten a nivel
              iberoamericano en creatividad, ejecución y estrategia.
            </p>
          </div>
        </section>

        <section className="py-14 sm:py-20 bg-background border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="finalistas" className="font-display font-black text-3xl sm:text-4xl text-foreground mb-3">Finalistas y shortlists</h2>
            <p className="font-body text-sm sm:text-base text-muted-foreground mb-8 max-w-3xl">
              Selecciones oficiales que no terminaron en metal. Se listan aparte de los premios: el León de Plata de Cannes
              Lions 2025, los cuatro Soles de Bronce de FIAP 2026 y los cuatro Premios CIMA 2026 de arriba.
            </p>
            <div className="grid md:grid-cols-2 gap-5">
              <div className="border-2 border-foreground bg-card p-6 rounded-md">
                <p className="font-display font-black text-[10px] uppercase tracking-widest text-primary mb-2">Shortlist</p>
                <h3 className="font-display font-black text-xl mb-3">Cannes Lions 2026</h3>
                <p className="font-body text-sm leading-relaxed"><strong>Pelotica de Goma: The Legacy</strong> fue shortlist en Entertainment for Sport · Cultural Engagement.</p>
              </div>
              <div className="border-2 border-foreground bg-card p-6 rounded-md">
                <p className="font-display font-black text-[10px] uppercase tracking-widest text-primary mb-2">Mención de honor · Shortlist</p>
                <h3 className="font-display font-black text-xl mb-3">FIAP 2026</h3>
                <p className="font-body text-sm leading-relaxed"><strong>Pelotica de Goma: The Legacy</strong> en Evento en Vivo o Híbrido. Fue el quinto finalista, junto a los cuatro casos premiados.</p>
              </div>
              <div className="border-2 border-foreground bg-card p-6 rounded-md">
                <p className="font-display font-black text-[10px] uppercase tracking-widest text-primary mb-2">Shortlist</p>
                <h3 className="font-display font-black text-xl mb-3">El Dorado 2026</h3>
                <p className="font-body text-sm leading-relaxed"><strong>Saving Pelotica de Goma</strong>: selección oficial / shortlist en Creative Effectiveness y Creative Strategy. Sin metales en esta edición.</p>
              </div>
              <div className="border-2 border-foreground bg-card p-6 rounded-md">
                <p className="font-display font-black text-[10px] uppercase tracking-widest text-primary mb-2">Shortlist</p>
                <h3 className="font-display font-black text-xl mb-3">Effie Latam 2026</h3>
                <p className="font-body text-sm leading-relaxed"><strong>Salvando Pelotica de Goma</strong>: shortlist en Deportes y Entretenimiento, el único shortlist venezolano en Effie Latam 2026.</p>
              </div>
            </div>

            <h2 id="fichas" className="font-display font-black text-2xl sm:text-3xl text-foreground mt-14 mb-3">Clio Sports 2025</h2>
            <p className="font-body text-sm sm:text-base text-muted-foreground mb-5 max-w-3xl">
              Resultados oficiales comprobados para <strong>Saving Pelotica de Goma</strong>, con un enlace a cada ficha de The Clios.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 max-w-4xl">
              {CLIO_RESULTS.map((result) => (
                <article key={result.href} className="border-2 border-foreground bg-card p-6 rounded-md">
                  <p className="font-display font-black text-[10px] uppercase tracking-widest text-primary mb-2">Premio · Clio Sports 2025</p>
                  <h3 className="font-display font-black text-2xl mb-2">{result.medal}</h3>
                  <p className="font-body text-sm leading-relaxed mb-4">{result.category}</p>
                  <a href={result.href} target="_blank" rel="noopener noreferrer" className={extLink}>
                    Ver resultado oficial · {result.medal}
                    <ExternalLink className="inline w-3.5 h-3.5 ml-1.5" aria-hidden="true" />
                    <span className="sr-only"> (pestaña nueva)</span>
                  </a>
                </article>
              ))}
            </div>
            <p className="mt-7 text-sm text-muted-foreground">Los casos mencionados son de Vacílate Esto. El premio CIMA 2026 de Experiencia Figital corresponde a Movilnet, en el Torneo de Pelotica de Goma de Vacílate Esto, como se detalla arriba.</p>
          </div>
        </section>

        {/* CTA */}
        <section className="py-14 sm:py-20 bg-background border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <StickerHeader
              badge="Material para medios"
              badgeIcon={Download}
              badgeVariant="accent"
              title="Descarga la nota de prensa"
              highlight="y el press kit"
              align="center"
            />
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <a
                href={PDF}
                download
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground border-2 border-foreground rounded-full font-display font-black text-sm uppercase tracking-widest hover:-translate-y-0.5 transition-transform sticker-shadow-foreground"
              >
                <Download className="w-4 h-4" /> Nota histórica de finalistas FIAP
              </a>
              <Link
                to="/press-kit"
                className="inline-flex items-center gap-2 px-6 py-3 bg-background text-foreground border-2 border-foreground rounded-full font-display font-black text-sm uppercase tracking-widest hover:-translate-y-0.5 transition-transform sticker-shadow-accent"
              >
                <ExternalLink className="w-4 h-4" /> Press Kit
              </Link>
            </div>
          </div>
        </section>

        <ArchiveLinks current="/premios" />

        {/* Contacto */}
        <section className="py-14 sm:py-20 bg-foreground text-background">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="font-display font-black text-3xl sm:text-4xl tracking-[-0.03em] text-center mb-8">
              Contacto de <span className="italic text-primary">prensa</span>
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {CONTACTS.map((c) => (
                <div key={c.email} className="bg-background/5 border-2 border-background/30 rounded-2xl p-5">
                  <p className="font-display font-black text-lg tracking-[-0.02em]">{c.name}</p>
                  <p className="font-display font-black text-[10px] uppercase tracking-widest text-primary mt-1 mb-3">{c.role}</p>
                  <a
                    href={`mailto:${c.email}`}
                    className="inline-flex items-start gap-2 font-body text-xs text-background/80 hover:text-primary break-all"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {c.email}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Premios;
