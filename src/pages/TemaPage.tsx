import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Tags } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotFound from "@/pages/NotFound";
import PassageList from "@/components/PassageList";
import { SITE } from "@/lib/seo";
import { episodePath } from "@/lib/episodes";
import { TRANSCRIPT_INDEX, formatEpisodeDate } from "@/lib/transcripts";
import { fetchTopicArchive } from "@/lib/archive";
import { guestPath, guestsForEpisode } from "@/data/guests";
import { passagesForTopic, passageYoutubeUrl, topicPath } from "@/data/topics";
import { ARCHIVE_TOPICS, archiveTopicBySlug, clock, passageAnchor, youtubeAtSecond } from "@/data/archive";

const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const h2 = "font-display font-black text-3xl sm:text-4xl tracking-[-0.035em] leading-tight";
const EPISODES = new Map(TRANSCRIPT_INDEX.map((e) => [e.id, e]));

const Watch = ({ videoId, t }: { videoId: string; t: number }) => (
  <a href={youtubeAtSecond(videoId, t)} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-semibold text-sm ${link}`}>
    <ExternalLink className="w-4 h-4" aria-hidden="true" /> Ver en YouTube desde el minuto {clock(t)}
    <span className="sr-only"> (pestaña nueva)</span>
  </a>
);

const TemaPage = () => {
  const { slug = "" } = useParams();
  const topic = archiveTopicBySlug(slug);
  const passages = topic ? passagesForTopic(topic.slug).filter((p) => EPISODES.has(p.videoId)) : [];
  const archive = useQuery({
    queryKey: ["archivo-tema", slug],
    enabled: Boolean(topic?.generated),
    staleTime: Infinity,
    queryFn: () => fetchTopicArchive(slug),
  });
  if (!topic || (!topic.generated && passages.length === 0)) return <NotFound />;

  const url = `${SITE}${topicPath(topic.slug)}`;
  const title = `${topic.name} en Vacílate Esto | Temas`;
  const data = archive.data ?? null;
  const episodes = (data?.episodes ?? []).filter((e) => EPISODES.has(e.id));
  const guests = [...new Map(topic.episodeIds.flatMap((id) => guestsForEpisode(id)).map((g) => [g.slug, g])).values()];
  const related = data?.related.length ? data.related : ARCHIVE_TOPICS.filter((t) => t.curated && t.slug !== topic.slug);
  const badge = topic.generated
    ? `${topic.episodeCount} episodios${topic.shortCount ? ` · ${topic.shortCount} shorts` : ""}`
    : `${passages.length} preguntas`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": `${url}#pagina`, url, name: title, description: topic.description, inLanguage: "es-VE",
        about: { "@type": "Thing", name: topic.name },
        publisher: { "@type": "Organization", name: "Vacílate Esto", url: `${SITE}/` },
        mainEntity: {
          "@type": "ItemList", numberOfItems: passages.length + episodes.length,
          itemListElement: [
            ...passages.map((p) => ({
              "@type": "Clip", name: p.question, description: p.answer, startOffset: p.start, url: passageYoutubeUrl(p),
              isPartOf: { "@type": "VideoObject", "@id": `${SITE}${episodePath(p.videoId)}#video`, name: EPISODES.get(p.videoId)!.title, url: `${SITE}${episodePath(p.videoId)}` },
            })),
            ...episodes.map((e) => ({
              "@type": "Clip", name: e.h, description: e.x, startOffset: e.t, url: `${SITE}${episodePath(e.id)}#${passageAnchor(e.t)}`,
              isPartOf: { "@type": "VideoObject", "@id": `${SITE}${episodePath(e.id)}#video`, name: e.title, url: `${SITE}${episodePath(e.id)}` },
            })),
          ].map((item, i) => ({ "@type": "ListItem", position: i + 1, item })),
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
              <Tags className="w-4 h-4" aria-hidden="true" /> Tema · {badge}
            </p>
            <h1 className="font-display font-black text-4xl sm:text-6xl tracking-[-0.045em] leading-[0.98] break-words">{topic.name}</h1>
            <p className="font-body text-background/80 text-base sm:text-xl leading-relaxed mt-6 max-w-3xl">{topic.intro}</p>
          </div>
        </section>

        {passages.length > 0 && (
          <section aria-labelledby="preguntas-tema" className="py-14 sm:py-16 border-b-4 border-foreground">
            <div className="container mx-auto px-4 max-w-5xl">
              <h2 id="preguntas-tema" className={`${h2} mb-6`}>Preguntas y dónde se conversan</h2>
              <PassageList passages={passages} />
            </div>
          </section>
        )}

        {topic.generated && (
          <section aria-labelledby="extractos-tema" className="py-14 sm:py-16 border-b-4 border-foreground">
            <div className="container mx-auto px-4 max-w-5xl">
              <h2 id="extractos-tema" className={h2}>Dónde aparece en los episodios</h2>
              <p className="font-body text-base text-foreground/85 leading-relaxed mt-4 mb-6 max-w-3xl">
                Un extracto literal por episodio, tomado de la transcripción automática, con el enlace al momento del video. El orden
                es por cercanía al tema, no un ranking de calidad.
              </p>
              {archive.isLoading && <p role="status" className="font-body text-muted-foreground">Cargando extractos…</p>}
              {archive.isError && <p role="alert" className="font-body text-foreground">No pudimos cargar los extractos. Recarga la página para intentarlo de nuevo.</p>}
              <div className="grid gap-5" data-testid="extractos-tema">
                {episodes.map((e) => (
                  <article key={e.id} className="rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
                    <h3 className="font-display font-black text-xl sm:text-2xl leading-snug tracking-[-0.02em] break-words">
                      <Link to={`${episodePath(e.id)}#${passageAnchor(e.t)}`} className={link}>{e.title}</Link>
                    </h3>
                    <p className="font-body text-sm text-muted-foreground mt-2">
                      <time dateTime={e.date}>{formatEpisodeDate(e.date)}</time> · {e.h}
                    </p>
                    <p className="font-body text-base text-foreground/90 leading-relaxed mt-3">{e.x}</p>
                    <p className="mt-4"><Watch videoId={e.id} t={e.t} /></p>
                  </article>
                ))}
              </div>
              {data && data.moreEpisodes.length > 0 && (
                <>
                  <h3 className="font-display font-black text-xl tracking-[-0.02em] mt-10">Más episodios donde aparece el tema</h3>
                  <ul className="font-body text-base mt-4 grid gap-2 sm:grid-cols-2" data-testid="mas-episodios-tema">
                    {data.moreEpisodes.filter((e) => EPISODES.has(e.id)).map((e) => (
                      <li key={e.id}><Link to={`${episodePath(e.id)}#${passageAnchor(e.t)}`} className={link}>{e.title}</Link></li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>
        )}

        {data && data.shorts.length > 0 && (
          <section aria-labelledby="shorts-tema" className="py-14 sm:py-16 border-b-4 border-foreground">
            <div className="container mx-auto px-4 max-w-5xl">
              <h2 id="shorts-tema" className={`${h2} mb-6`}>Shorts relacionados</h2>
              <ul className="grid gap-5 sm:grid-cols-2" data-testid="shorts-tema">
                {data.shorts.map((s) => (
                  <li key={s.id} className="rounded-2xl border-2 border-foreground bg-card p-5">
                    <h3 className="font-display font-black text-lg leading-snug break-words">{s.title}</h3>
                    <p className="font-body text-sm text-muted-foreground mt-2"><time dateTime={s.date}>{formatEpisodeDate(s.date)}</time></p>
                    <p className="font-body text-base text-foreground/90 leading-relaxed mt-3">{s.x}</p>
                    <p className="mt-4"><Watch videoId={s.id} t={s.t} /></p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section aria-labelledby="relacionados-tema" className="py-12 sm:py-14 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="relacionados-tema" className="font-display font-black text-2xl tracking-[-0.03em]">Temas e invitados relacionados</h2>
            {!topic.generated && (
              <ul className="font-body text-base mt-4 space-y-2" data-testid="episodios-tema">
                {topic.episodeIds.filter((id) => EPISODES.has(id)).map((id) => (
                  <li key={id}><Link to={episodePath(id)} className={link}>{EPISODES.get(id)!.title}</Link></li>
                ))}
              </ul>
            )}
            <p className="flex flex-wrap gap-x-6 gap-y-2 font-body text-base mt-5" data-testid="temas-relacionados">
              {related.map((t) => <Link key={t.slug} to={topicPath(t.slug)} className={`font-semibold ${link}`}>{t.name}</Link>)}
            </p>
            {guests.length > 0 && (
              <p className="font-body text-base text-foreground/85 mt-5" data-testid="invitados-tema">
                Invitados en episodios con este tema:{" "}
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
              {passages.length > 0 && "Las preguntas con respuesta resumen con palabras propias un tramo revisado de un episodio. "}
              Los extractos son texto literal de las transcripciones automáticas, elegido por un programa que busca dónde se nombra
              el tema junto a términos relacionados. Pueden contener errores, no indican quién habla y sus tiempos son aproximados.
              Para el contexto completo, abre el episodio en el minuto indicado.
            </p>
            <p className="flex flex-wrap gap-x-6 gap-y-2 font-body text-base mt-5">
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
