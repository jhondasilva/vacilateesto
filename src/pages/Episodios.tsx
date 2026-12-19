import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import { FileText, Search, Users } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/seo";
import { episodePath } from "@/lib/episodes";
import { TRANSCRIPT_INDEX, foldText, formatDuration, formatEpisodeDate } from "@/lib/transcripts";
import { guestPath, guestsForEpisode } from "@/data/guests";
import { fetchNewTranscriptEpisodes } from "@/lib/liveTranscripts";

const URL_PAGE = `${SITE}/episodios`;
const COUNT = TRANSCRIPT_INDEX.length;
const TITLE = "Episodios con transcripción | Vacílate Esto";
const DESCRIPTION = `Archivo de ${COUNT} episodios largos de Vacílate Esto con transcripción automática completa, marcas de tiempo y enlace al momento exacto en YouTube.`;

const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";

const Episodios = () => {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const needle = foldText(q.trim());
  // Episodios con transcripción publicada después de generar el archivo estático.
  const fresh = useQuery({ queryKey: ["episodios-nuevos"], queryFn: fetchNewTranscriptEpisodes, staleTime: 5 * 60_000 });
  const episodes = useMemo(() => (fresh.data?.length ? [...fresh.data, ...TRANSCRIPT_INDEX].sort((a, b) => b.date.localeCompare(a.date)) : TRANSCRIPT_INDEX), [fresh.data]);
  const total = episodes.length;
  const folded = useMemo(() => episodes.map((e) => foldText(e.title)), [episodes]);
  const visible = folded.map((t) => !needle || t.includes(needle));
  const shown = visible.filter(Boolean).length;

  const setQuery = (value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set("q", value); else next.delete("q");
      return next;
    }, { replace: true });

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${URL_PAGE}#pagina`,
        url: URL_PAGE,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "es-VE",
        publisher: { "@type": "Organization", name: "Vacílate Esto", url: `${SITE}/` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: COUNT,
          itemListElement: TRANSCRIPT_INDEX.map((e, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: e.title,
            url: `${SITE}${episodePath(e.id)}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Episodios", item: URL_PAGE },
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
        <section className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-14 sm:pt-32 sm:pb-20">
          <div className="container mx-auto px-4 max-w-6xl">
            <p className="inline-flex items-center gap-2 px-4 py-2 mb-7 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-xs uppercase tracking-widest">
              <FileText className="w-4 h-4" aria-hidden="true" /> Archivo de episodios
            </p>
            <h1 className="font-display font-black text-4xl sm:text-6xl lg:text-7xl tracking-[-0.045em] leading-[0.98] max-w-5xl">
              Episodios con <span className="italic text-primary">transcripción</span>
            </h1>
            <p className="font-body text-background/80 text-base sm:text-xl leading-relaxed mt-6 max-w-3xl">
              {total} episodios largos de Vacílate Esto con su texto completo y marcas de tiempo que llevan al momento exacto en
              YouTube. Las transcripciones son automáticas: pueden tener errores y no identifican quién habla.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to="/invitados" className="inline-flex items-center gap-2 px-5 py-3 bg-background text-foreground border-2 border-background rounded-full font-display font-black text-sm hover:bg-primary hover:text-primary-foreground transition-colors">
                <Users className="w-4 h-4" aria-hidden="true" /> Directorio de invitados
              </Link>
              <Link to="/buscador" className="inline-flex items-center gap-2 px-5 py-3 border-2 border-background rounded-full font-display font-black text-sm hover:bg-background hover:text-foreground transition-colors">
                <Search className="w-4 h-4" aria-hidden="true" /> Buscador de momentos
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="lista-episodios" className="py-14 sm:py-20">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="lista-episodios" className="font-display font-black text-3xl sm:text-4xl tracking-[-0.035em] leading-tight">
              Todos los episodios, del más reciente al más antiguo
            </h2>
            <p className="font-body text-base text-foreground/85 leading-relaxed mt-4 max-w-3xl">
              El orden es cronológico, no un ranking. Algunos episodios publicados aún no tienen transcripción y no aparecen en
              esta lista; siguen disponibles en el <Link to="/buscador" className={link}>buscador</Link> y en YouTube.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full sm:max-w-md">
                <label htmlFor="buscar-episodio" className="mb-2 block font-display text-xs font-black uppercase tracking-wider">
                  Buscar por título
                </label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="buscar-episodio"
                    type="search"
                    value={q}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ej: fútbol, arepa, Roraima"
                    className="w-full rounded-full border-2 border-foreground bg-background py-3 pl-11 pr-4 font-body text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>
              </div>
              <p role="status" aria-live="polite" className="font-display font-black text-sm" data-testid="contador-episodios">
                Mostrando {shown} de {total} episodios
              </p>
            </div>

            <ol className="mt-6 divide-y-2 divide-foreground/10 border-y-4 border-foreground" data-testid="lista-episodios">
              {episodes.map((e, i) => {
                const guests = guestsForEpisode(e.id);
                return (
                  <li key={e.id} hidden={!visible[i]} className="py-4">
                    <Link to={episodePath(e.id)} className={`font-display font-black text-lg leading-snug break-words ${link}`}>
                      {e.title}
                    </Link>
                    <p className="font-body text-sm text-muted-foreground mt-1.5">
                      <time dateTime={e.date}>{formatEpisodeDate(e.date)}</time>
                      {e.duration ? <> · {formatDuration(e.duration)}</> : null}
                      {e.words > 0 ? <>{" · "}{e.words.toLocaleString("es-VE")} palabras transcritas</> : <>{" · "}transcripción nueva</>}
                    </p>
                    {guests.length > 0 && (
                      <p className="font-body text-sm mt-1.5">
                        Con{" "}
                        {guests.map((g, j) => (
                          <span key={g.slug}>
                            {j > 0 && (j === guests.length - 1 ? " y " : ", ")}
                            <Link to={guestPath(g.slug)} className={link}>{g.name}</Link>
                          </span>
                        ))}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
            {shown === 0 && (
              <p className="mt-4 font-body text-foreground/85">Ningún título contiene «{q.trim()}». Prueba con otra palabra.</p>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Episodios;
