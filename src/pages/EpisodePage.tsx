import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotFound from "@/pages/NotFound";
import { supabase } from "@/integrations/supabase/client";
import { SITE } from "@/lib/seo";
import { useQuery } from "@tanstack/react-query";
import { episodeJsonLd, isValidVideoId, type PublicEpisode } from "@/lib/episodes";
import EpisodeTranscript from "@/components/EpisodeTranscript";
import { formatDuration, hasTranscript, parseTranscript, transcriptUrl, type TranscriptSegment } from "@/lib/transcripts";
import { guestPath, guestsForEpisode } from "@/data/guests";
import { topicPath } from "@/data/topics";
import { archiveTopicsForEpisode, passageAnchor, youtubeAtSecond } from "@/data/archive";
import { fetchEpisodeArchive } from "@/lib/archive";
import EpisodeArchive from "@/components/EpisodeArchive";
import { fetchLiveTranscript } from "@/lib/liveTranscripts";

const NO_SEGMENTS: TranscriptSegment[] = [];

const EpisodePage = () => {
  const { videoId = "" } = useParams();
  const [episode, setEpisode] = useState<PublicEpisode | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing" | "error">("loading");

  useEffect(() => {
    // Limpia el episodio anterior para no mezclar título viejo con canonical nuevo.
    setEpisode(null);
    if (!isValidVideoId(videoId)) { setState("missing"); return; }
    let alive = true;
    setState("loading");
    // Solo columnas ya públicas del catálogo. La transcripción llega como archivo estático
    // generado; si el episodio es más nuevo que el archivo, se lee solo su texto y tiempos.
    supabase
      .from("yt_videos")
      .select("video_id, title, description, thumbnail_url, published_at, duration_seconds, kind")
      .eq("video_id", videoId)
      .eq("is_available", true)
      .not("published_at", "is", null)
      .lte("published_at", new Date().toISOString())
      .maybeSingle()
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) { setState("error"); return; }
        if (data) { setEpisode(data as PublicEpisode); setState("ok"); } else setState("missing");
      });
    return () => { alive = false; };
  }, [videoId]);

  // Archivo estático por episodio; solo existe para episodios largos públicos con transcripción.
  // Un episodio largo que aún no está en el archivo se consulta en vivo (solo texto y tiempos).
  const inStatic = isValidVideoId(videoId) && hasTranscript(videoId);
  const live = !inStatic && state === "ok" && episode?.video_id === videoId && episode.kind === "podcast";
  const transcript = useQuery({
    queryKey: ["transcripcion", videoId, inStatic ? "archivo" : "vivo"],
    enabled: inStatic || live,
    staleTime: inStatic ? Infinity : 5 * 60_000,
    queryFn: async () => {
      if (!inStatic) return fetchLiveTranscript(videoId);
      const res = await fetch(transcriptUrl(videoId));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parseTranscript(await res.json(), videoId);
    },
  });
  const segments = transcript.data ?? NO_SEGMENTS;
  const withTranscript = inStatic || (live && (transcript.isLoading || segments.length > 0));
  const transcriptText = useMemo(() => segments.map(([, t]) => t).join(" "), [segments]);
  const guests = guestsForEpisode(videoId);
  const topics = archiveTopicsForEpisode(videoId);
  // Índice de pasajes generado junto con la transcripción estática.
  const archive = useQuery({ queryKey: ["archivo-episodio", videoId], enabled: inStatic, staleTime: Infinity, queryFn: () => fetchEpisodeArchive(videoId) });

  if (state === "missing") return <NotFound />;

  const url = `${SITE}/episodios/${videoId}`;
  const shown = state === "ok" && episode && episode.video_id === videoId ? episode : null;
  const date = shown?.published_at ? new Date(shown.published_at) : null;

  return (
    <div className="min-h-screen bg-background">
      {!shown && (
        <Helmet>
          <title>{state === "error" ? "Episodio no disponible por ahora | Vacílate Esto" : "Cargando episodio | Vacílate Esto"}</title>
        </Helmet>
      )}
      {shown && (
        <Helmet>
          <title>{`${shown.title} | Vacílate Esto`}</title>
          <meta name="description" content={(shown.description || shown.title).slice(0, 160)} />
          <link rel="canonical" href={url} />
          <meta property="og:type" content="video.other" />
          <meta property="og:url" content={url} />
          <meta property="og:title" content={shown.title} />
          <meta property="og:description" content={(shown.description || shown.title).slice(0, 200)} />
          <meta name="twitter:title" content={shown.title} />
          <meta name="twitter:description" content={(shown.description || shown.title).slice(0, 200)} />
          {shown.thumbnail_url && <meta property="og:image" content={shown.thumbnail_url} />}
          {shown.thumbnail_url && <meta name="twitter:image" content={shown.thumbnail_url} />}
          <script type="application/ld+json">{JSON.stringify({
            ...episodeJsonLd(shown, transcriptText || undefined),
            ...(archive.data?.passages.length ? {
              hasPart: archive.data.passages.map((p) => ({ "@type": "Clip", name: p.h, startOffset: p.t, url: `${url}#${passageAnchor(p.t)}`, sameAs: youtubeAtSecond(videoId, p.t) })),
            } : {}),
          })}</script>
        </Helmet>
      )}
      <Header />
      <main className="container mx-auto max-w-4xl px-4 pb-16 pt-28">
        <nav aria-label="Ruta de navegación" className="mb-6 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">Inicio</Link>
          <span aria-hidden="true"> / </span>
          <Link to="/episodios" className="hover:text-primary">Episodios</Link>
        </nav>
        {state === "error" ? (
          <div role="alert" className="space-y-4">
            <p className="text-foreground">No pudimos cargar este episodio en este momento. Revisa tu conexión e inténtalo de nuevo.</p>
            <button type="button" onClick={() => window.location.reload()} className="font-semibold text-primary hover:underline">Reintentar</button>
          </div>
        ) : !shown ? (
          <div role="status" data-pageview-wait="" className="space-y-4">
            <div className="h-10 w-3/4 animate-pulse rounded bg-muted" />
            <div className="aspect-video w-full animate-pulse rounded-2xl bg-muted" />
            <span className="sr-only">Cargando episodio…</span>
          </div>
        ) : (
          <article>
            <h1 className="mb-3 font-display text-3xl font-bold text-foreground md:text-4xl">{shown.title}</h1>
            <p className="mb-6 text-sm text-muted-foreground">
              {date && <time dateTime={shown.published_at!}>{date.toLocaleDateString("es-VE", { day: "numeric", month: "long", year: "numeric" })}</time>}
              {shown.duration_seconds ? <> · {formatDuration(shown.duration_seconds)}</> : null}
            </p>
            <div className="mb-8 aspect-video w-full overflow-hidden rounded-2xl border border-border bg-muted">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${shown.video_id}`}
                title={shown.title}
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            {shown.description && (
              <p className="mb-8 whitespace-pre-line text-foreground/90">{shown.description}</p>
            )}
            {guests.length > 0 && (
              <p className="mb-6 font-body text-foreground/90" data-testid="invitados-episodio">
                <span className="font-display font-black">{guests.length === 1 ? "Invitado en este episodio: " : "Invitados en este episodio: "}</span>
                {guests.map((g, i) => (
                  <span key={g.slug}>
                    {i > 0 && (i === guests.length - 1 ? " y " : ", ")}
                    <Link to={guestPath(g.slug)} className="font-semibold text-primary underline underline-offset-4 hover:text-foreground">{g.name}</Link>
                  </span>
                ))}
              </p>
            )}
            {topics.length > 0 && (
              <p className="mb-6 font-body text-foreground/90" data-testid="temas-episodio">
                <span className="font-display font-black">Temas relacionados: </span>
                {topics.map((t, i) => (
                  <span key={t.slug}>
                    {i > 0 && (i === topics.length - 1 ? " y " : ", ")}
                    <Link to={topicPath(t.slug)} className="font-semibold text-primary underline underline-offset-4 hover:text-foreground">{t.name}</Link>
                  </span>
                ))}
              </p>
            )}
            <div className="flex flex-wrap gap-4 text-sm">
              <a href={`https://www.youtube.com/watch?v=${shown.video_id}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">Ver en YouTube</a>
              <Link to="/episodios" className="font-semibold text-primary hover:underline">Todos los episodios con transcripción</Link>
              <Link to="/buscador" className="font-semibold text-primary hover:underline">Buscar en otros episodios</Link>
              <Link to="/invitados" className="font-semibold text-primary hover:underline">Directorio de invitados</Link>
            </div>
            {archive.data && <EpisodeArchive videoId={shown.video_id} data={archive.data} />}
            <EpisodeTranscript
              videoId={shown.video_id}
              segments={segments}
              state={!withTranscript ? "none" : transcript.isError ? "error" : transcript.isSuccess ? "ok" : "loading"}
            />
          </article>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default EpisodePage;
