import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, Tags } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/seo";
import { passagesForTopic, topicPath } from "@/data/topics";
import { ARCHIVE_TOPICS as TOPICS } from "@/data/archive";

const URL_PAGE = `${SITE}/temas`;
const TITLE = "Temas de Vacílate Esto | Extractos con episodio y minuto";
const DESCRIPTION = `${TOPICS.length} temas del archivo de Vacílate Esto con extractos de episodios y shorts, y enlace al minuto exacto en YouTube donde se conversa cada uno.`;
const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";

const Temas = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": `${URL_PAGE}#pagina`, url: URL_PAGE, name: TITLE, description: DESCRIPTION, inLanguage: "es-VE",
        publisher: { "@type": "Organization", name: "Vacílate Esto", url: `${SITE}/` },
        mainEntity: {
          "@type": "ItemList", numberOfItems: TOPICS.length,
          itemListElement: TOPICS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE}${topicPath(t.slug)}` })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Temas", item: URL_PAGE },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={URL_PAGE} />
        <meta property="og:url" content={URL_PAGE} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>
      <Header />
      <main>
        <section className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="container mx-auto px-4 max-w-5xl">
            <nav aria-label="Ruta de navegación" className="mb-6 font-body text-sm text-background/70">
              <Link to="/" className="hover:text-primary">Inicio</Link>
            </nav>
            <p className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-xs uppercase tracking-widest">
              <Tags className="w-4 h-4" aria-hidden="true" /> {TOPICS.length} temas
            </p>
            <h1 className="font-display font-black text-4xl sm:text-6xl tracking-[-0.045em] leading-[0.98]">Temas del archivo</h1>
            <p className="font-body text-background/80 text-base sm:text-xl leading-relaxed mt-6 max-w-3xl">
              Cada tema reúne extractos de las transcripciones con el enlace al episodio y al minuto donde se conversa, además
              de shorts relacionados. Solo se publican temas que aparecen en varios episodios; el orden es alfabético.
            </p>
            <p className="font-body text-background/80 text-base leading-relaxed mt-4 max-w-3xl">
              Para leer un asunto ya resumido, con su pregunta y su respuesta, están las fichas de la{" "}
              <Link to="/biblioteca" className="underline decoration-2 underline-offset-4 hover:text-primary">Biblioteca de Vacílate Esto</Link>.
            </p>
          </div>
        </section>

        <section aria-labelledby="lista-temas" className="py-14 sm:py-16">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="lista-temas" className="sr-only">Lista de temas</h2>
            <ul className="grid gap-5 sm:grid-cols-2" data-testid="lista-temas">
              {TOPICS.map((t) => {
                const count = passagesForTopic(t.slug).length;
                return (
                  <li key={t.slug} className="rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
                    <h3 className="font-display font-black text-2xl tracking-[-0.03em] leading-tight">
                      <Link to={topicPath(t.slug)} className={link}>{t.name}</Link>
                    </h3>
                    <p className="font-body text-base text-foreground/85 leading-relaxed mt-3">{t.description}</p>
                    <p className="font-body text-sm text-muted-foreground mt-3">
                      {[
                        t.episodeCount ? `${t.episodeCount} episodios` : "",
                        t.shortCount ? `${t.shortCount} shorts` : "",
                        count ? `${count} preguntas revisadas` : "",
                      ].filter(Boolean).join(" · ")}
                    </p>
                    <Link to={topicPath(t.slug)} className={`inline-flex items-center gap-1.5 font-semibold mt-4 ${link}`}>
                      Ver el tema <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      <span className="sr-only">: {t.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="flex flex-wrap gap-x-6 gap-y-2 font-body text-base mt-10">
              <Link to="/buscador" className={`font-semibold ${link}`}>Buscar otro tema en los episodios</Link>
              <Link to="/episodios" className={`font-semibold ${link}`}>Episodios con transcripción</Link>
              <Link to="/invitados" className={`font-semibold ${link}`}>Invitados</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Temas;
