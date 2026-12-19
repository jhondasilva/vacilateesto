import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import { Tags } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotFound from "@/pages/NotFound";
import PassageList from "@/components/PassageList";
import { SITE } from "@/lib/seo";
import { episodePath } from "@/lib/episodes";
import { TRANSCRIPT_INDEX } from "@/lib/transcripts";
import { guestPath, guestsForEpisode } from "@/data/guests";
import { passagesForTopic, passageYoutubeUrl, topicBySlug, topicPath, TOPICS } from "@/data/topics";

const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const EPISODES = new Map(TRANSCRIPT_INDEX.map((e) => [e.id, e]));

const TemaPage = () => {
  const { slug = "" } = useParams();
  const topic = topicBySlug(slug);
  const passages = topic ? passagesForTopic(topic.slug).filter((p) => EPISODES.has(p.videoId)) : [];
  if (!topic || passages.length === 0) return <NotFound />;

  const url = `${SITE}${topicPath(topic.slug)}`;
  const title = `${topic.name} en Vacílate Esto | Temas`;
  const episodeIds = [...new Set(passages.map((p) => p.videoId))];
  const guests = [...new Map(episodeIds.flatMap((id) => guestsForEpisode(id)).map((g) => [g.slug, g])).values()];
  const others = TOPICS.filter((t) => t.slug !== topic.slug);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": `${url}#pagina`, url, name: title, description: topic.description, inLanguage: "es-VE",
        about: { "@type": "Thing", name: topic.name },
        publisher: { "@type": "Organization", name: "Vacílate Esto", url: `${SITE}/` },
        mainEntity: {
          "@type": "ItemList", numberOfItems: passages.length,
          itemListElement: passages.map((p, i) => ({
            "@type": "ListItem", position: i + 1,
            item: {
              "@type": "Clip", name: p.question, description: p.answer, startOffset: p.start, url: passageYoutubeUrl(p),
              isPartOf: { "@type": "VideoObject", "@id": `${SITE}${episodePath(p.videoId)}#video`, name: EPISODES.get(p.videoId)!.title, url: `${SITE}${episodePath(p.videoId)}` },
            },
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Temas", item: `${SITE}/temas` },
          { "@type": "ListItem", position: 3, name: topic.name, item: url },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={topic.description} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={topic.description} />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>
      <Header />
      <main>
        <section className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="container mx-auto px-4 max-w-5xl">
            <nav aria-label="Ruta de navegación" className="mb-6 font-body text-sm text-background/70">
              <Link to="/" className="hover:text-primary">Inicio</Link>
              <span aria-hidden="true"> / </span>
              <Link to="/temas" className="hover:text-primary">Temas</Link>
            </nav>
            <p className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-xs uppercase tracking-widest">
              <Tags className="w-4 h-4" aria-hidden="true" /> Tema · {passages.length} preguntas
            </p>
            <h1 className="font-display font-black text-4xl sm:text-6xl tracking-[-0.045em] leading-[0.98] break-words">{topic.name}</h1>
            <p className="font-body text-background/80 text-base sm:text-xl leading-relaxed mt-6 max-w-3xl">{topic.intro}</p>
          </div>
        </section>

        <section aria-labelledby="preguntas-tema" className="py-14 sm:py-16 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="preguntas-tema" className="font-display font-black text-3xl sm:text-4xl tracking-[-0.035em] leading-tight mb-6">
              Preguntas y dónde se conversan
            </h2>
            <PassageList passages={passages} />
          </div>
        </section>

        <section aria-labelledby="relacionados-tema" className="py-12 sm:py-14 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="relacionados-tema" className="font-display font-black text-2xl tracking-[-0.03em]">Episodios e invitados relacionados</h2>
            <ul className="font-body text-base mt-4 space-y-2" data-testid="episodios-tema">
              {episodeIds.map((id) => (
                <li key={id}><Link to={episodePath(id)} className={link}>{EPISODES.get(id)!.title}</Link></li>
              ))}
            </ul>
            {guests.length > 0 && (
              <p className="font-body text-base text-foreground/85 mt-5" data-testid="invitados-tema">
                Invitados en estos episodios:{" "}
                {guests.map((g, i) => (
                  <span key={g.slug}>
                    {i > 0 && (i === guests.length - 1 ? " y " : ", ")}
                    <Link to={guestPath(g.slug)} className={link}>{g.name}</Link>
                  </span>
                ))}
                .
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="nota-tema" className="py-12 sm:py-14">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="nota-tema" className="font-display font-black text-2xl tracking-[-0.03em]">Cómo se armó esta página</h2>
            <p className="font-body text-base text-foreground/85 leading-relaxed mt-3 max-w-3xl">
              Cada respuesta resume con palabras propias un tramo concreto de un episodio. No es una cita textual ni indica quién
              habla: las transcripciones son automáticas, pueden contener errores y no identifican a las personas. Para el contexto
              completo, abre el episodio en el minuto indicado.
            </p>
            <p className="flex flex-wrap gap-x-6 gap-y-2 font-body text-base mt-5">
              {others.map((t) => <Link key={t.slug} to={topicPath(t.slug)} className={`font-semibold ${link}`}>{t.name}</Link>)}
              <Link to="/temas" className={`font-semibold ${link}`}>Todos los temas</Link>
              <Link to={`/buscador?q=${encodeURIComponent(topic.name)}`} className={`font-semibold ${link}`}>Buscar más momentos</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default TemaPage;
