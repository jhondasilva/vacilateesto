import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import { ExternalLink, FileText, Users } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotFound from "@/pages/NotFound";
import { SITE } from "@/lib/seo";
import { episodePath } from "@/lib/episodes";
import { hasTranscript } from "@/lib/transcripts";
import { GUESTS, guestBySlug, guestPath } from "@/data/guests";
import PassageList from "@/components/PassageList";
import { PASSAGES, topicPath } from "@/data/topics";
import { archiveTopicsForEpisodes } from "@/data/archive";

const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";

const InvitadoPage = () => {
  const { slug = "" } = useParams();
  const guest = guestBySlug(slug);
  if (!guest) return <NotFound />;

  const url = `${SITE}${guestPath(guest.slug)}`;
  const count = guest.episodes.length;
  const title = `${guest.name} en Vacílate Esto | Invitados`;
  const description = `${guest.name} en Vacílate Esto: ${count === 1 ? "1 episodio" : `${count} episodios`}. ${guest.summary}`.slice(0, 200);
  // Invitados que compartieron episodio (el título los nombra juntos).
  const companions = GUESTS.filter(
    (g) => g.slug !== guest.slug && g.episodes.some((e) => guest.episodes.some((mine) => mine.videoId === e.videoId)),
  );

  const passages = PASSAGES.filter((p) => guest.episodes.some((e) => e.videoId === p.videoId) && hasTranscript(p.videoId));
  // Temas con evidencia en sus episodios: pasajes revisados o extractos detectados en la transcripción.
  const topics = archiveTopicsForEpisodes(guest.episodes.map((e) => e.videoId));

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${url}#pagina`,
        url,
        name: title,
        description,
        inLanguage: "es-VE",
        publisher: { "@type": "Organization", name: "Vacílate Esto", url: `${SITE}/` },
        mainEntity: { "@id": `${url}#invitado` },
      },
      {
        // Solo el nombre y los episodios: sin cargos ni datos biográficos no verificados.
        "@type": guest.kind === "agrupacion" ? "MusicGroup" : "Person",
        "@id": `${url}#invitado`,
        name: guest.name,
        subjectOf: guest.episodes.map((e) => ({
          "@type": "VideoObject",
          "@id": `${SITE}${episodePath(e.videoId)}#video`,
          name: e.title,
          url: `${SITE}${episodePath(e.videoId)}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Invitados", item: `${SITE}/invitados` },
          { "@type": "ListItem", position: 3, name: guest.name, item: url },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="profile" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>
      <Header />
      <main>
        <section className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="container mx-auto px-4 max-w-5xl">
            <nav aria-label="Ruta de navegación" className="mb-6 font-body text-sm text-background/70">
              <Link to="/" className="hover:text-primary">Inicio</Link>
              <span aria-hidden="true"> / </span>
              <Link to="/invitados" className="hover:text-primary">Invitados</Link>
            </nav>
            <p className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-xs uppercase tracking-widest">
              <Users className="w-4 h-4" aria-hidden="true" />
              {guest.kind === "agrupacion" ? "Agrupación invitada" : "Invitado"} · {count === 1 ? "1 episodio" : `${count} episodios`}
            </p>
            <h1 className="font-display font-black text-4xl sm:text-6xl tracking-[-0.045em] leading-[0.98] break-words">{guest.name}</h1>
            <p className="font-body text-background/80 text-base sm:text-xl leading-relaxed mt-6 max-w-3xl">{guest.summary}</p>
          </div>
        </section>

        <section aria-labelledby="episodios-invitado" className="py-14 sm:py-16 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="episodios-invitado" className="font-display font-black text-3xl sm:text-4xl tracking-[-0.035em] leading-tight">
              {count === 1 ? "Episodio en Vacílate Esto" : "Episodios en Vacílate Esto"}
            </h2>
            <ul className="mt-6 grid gap-5" data-testid="episodios-invitado">
              {guest.episodes.map((e) => (
                <li key={e.videoId} className="rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
                  <p className="font-display font-black text-[11px] uppercase tracking-wider text-muted-foreground">Tema según el título</p>
                  <p className="font-body text-base text-foreground/90 mt-1">{e.topic}</p>
                  <h3 className="font-display font-black text-xl sm:text-2xl leading-snug tracking-[-0.02em] mt-4 break-words">
                    <Link to={episodePath(e.videoId)} className={link}>{e.title}</Link>
                  </h3>
                  <p className="flex flex-wrap gap-x-5 gap-y-2 font-body text-sm mt-4">
                    <Link to={episodePath(e.videoId)} className={`inline-flex items-center gap-1.5 font-semibold ${link}`}>
                      <FileText className="w-4 h-4" aria-hidden="true" />
                      {hasTranscript(e.videoId) ? "Ver episodio y transcripción" : "Ver episodio"}
                    </Link>
                    <a href={`https://www.youtube.com/watch?v=${e.videoId}`} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-semibold ${link}`}>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" /> Ver en YouTube
                      <span className="sr-only"> (pestaña nueva)</span>
                    </a>
                  </p>
                </li>
              ))}
            </ul>
            {companions.length > 0 && (
              <p className="font-body text-base text-foreground/85 mt-6">
                Compartió episodio con{" "}
                {companions.map((g, i) => (
                  <span key={g.slug}>
                    {i > 0 && (i === companions.length - 1 ? " y " : ", ")}
                    <Link to={guestPath(g.slug)} className={link}>{g.name}</Link>
                  </span>
                ))}
                .
              </p>
            )}
          </div>
        </section>

        {(passages.length > 0 || topics.length > 0) && (
          <section aria-labelledby="pasajes-invitado" className="py-14 sm:py-16 border-b-4 border-foreground">
            <div className="container mx-auto px-4 max-w-5xl">
              <h2 id="pasajes-invitado" className="font-display font-black text-3xl sm:text-4xl tracking-[-0.035em] leading-tight mb-6">
                {passages.length > 0 ? "Momentos de la conversación" : "Temas en sus episodios"}
              </h2>
              {passages.length > 0 && <PassageList passages={passages} />}
              {topics.length > 0 && (
                <p className="font-body text-base text-foreground/85 mt-6" data-testid="temas-invitado">
                  {passages.length > 0 ? "Temas relacionados" : "En sus episodios hay extractos sobre"}:{" "}
                  {topics.map((t, i) => (
                    <span key={t.slug}>
                      {i > 0 && (i === topics.length - 1 ? " y " : ", ")}
                      <Link to={topicPath(t.slug)} className={link}>{t.name}</Link>
                    </span>
                  ))}
                  .
                </p>
              )}
            </div>
          </section>
        )}

        <section aria-labelledby="nota-ficha" className="py-12 sm:py-14">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="nota-ficha" className="font-display font-black text-2xl tracking-[-0.03em]">Cómo se armó esta ficha</h2>
            <p className="font-body text-base text-foreground/85 leading-relaxed mt-3 max-w-3xl">
              Esta ficha se basa en los títulos públicos de los episodios{passages.length > 0 ? " y en tramos revisados de su transcripción, resumidos con palabras propias y enlazados al minuto exacto" : ""}.
              No es una biografía ni reproduce citas textuales. Para saber qué se dijo, mira el episodio o revisa su transcripción
              automática, que puede contener errores y no identifica quién habla.
            </p>
            <p className="flex flex-wrap gap-x-6 gap-y-2 font-body text-base mt-5">
              <Link to="/invitados" className={`font-semibold ${link}`}>Todos los invitados</Link>
              <Link to="/temas" className={`font-semibold ${link}`}>Temas</Link>
              <Link to="/episodios" className={`font-semibold ${link}`}>Episodios con transcripción</Link>
              <Link to="/hosts" className={`font-semibold ${link}`}>Hosts de Vacílate Esto</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default InvitadoPage;
