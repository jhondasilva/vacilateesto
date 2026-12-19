import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import { FileText, Search, Users } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/seo";
import { GUESTS, GUEST_EPISODE_IDS, guestPath, matchesGuest } from "@/data/guests";

const URL_PAGE = `${SITE}/invitados`;
const TITLE = "Invitados de Vacílate Esto | Directorio";
const DESCRIPTION = `Directorio inicial de ${GUESTS.length} invitados de Vacílate Esto en ${GUEST_EPISODE_IDS.length} episodios: quién estuvo, de qué se habló según cada título y enlace a cada episodio.`;

const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";

const Invitados = () => {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const visible = GUESTS.map((g) => matchesGuest(g, q));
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
          numberOfItems: GUESTS.length,
          itemListElement: GUESTS.map((g, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: g.name,
            url: `${SITE}${guestPath(g.slug)}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Invitados", item: URL_PAGE },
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
              <Users className="w-4 h-4" aria-hidden="true" /> Directorio de invitados
            </p>
            <h1 className="font-display font-black text-4xl sm:text-6xl lg:text-7xl tracking-[-0.045em] leading-[0.98] max-w-5xl">
              Quién ha pasado por <span className="italic text-primary">Vacílate Esto</span>
            </h1>
            <p className="font-body text-background/80 text-base sm:text-xl leading-relaxed mt-6 max-w-3xl">
              Directorio inicial: {GUESTS.length} invitados en {GUEST_EPISODE_IDS.length} episodios. Cada ficha reúne los episodios
              en los que participó y los temas que anuncia cada título. No incluye biografías ni citas.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to="/episodios" className="inline-flex items-center gap-2 px-5 py-3 bg-background text-foreground border-2 border-background rounded-full font-display font-black text-sm hover:bg-primary hover:text-primary-foreground transition-colors">
                <FileText className="w-4 h-4" aria-hidden="true" /> Episodios con transcripción
              </Link>
              <Link to="/hosts" className="inline-flex items-center gap-2 px-5 py-3 border-2 border-background rounded-full font-display font-black text-sm hover:bg-background hover:text-foreground transition-colors">
                Conoce a los hosts
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="lista-invitados" className="py-14 sm:py-20">
          <div className="container mx-auto px-4 max-w-6xl">
            <h2 id="lista-invitados" className="font-display font-black text-3xl sm:text-4xl tracking-[-0.035em] leading-tight">
              Invitados en orden alfabético
            </h2>
            <p className="font-body text-base text-foreground/85 leading-relaxed mt-4 max-w-3xl">
              El orden es alfabético por nombre, no un ranking. Quien aparece en varios episodios tiene una sola ficha, y cuando
              un episodio tuvo más de un invitado, cada uno tiene la suya.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full sm:max-w-md">
                <label htmlFor="buscar-invitado" className="mb-2 block font-display text-xs font-black uppercase tracking-wider">
                  Buscar por nombre o tema
                </label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="buscar-invitado"
                    type="search"
                    value={q}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ej: Marjori, gastronomía, fútbol"
                    className="w-full rounded-full border-2 border-foreground bg-background py-3 pl-11 pr-4 font-body text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>
              </div>
              <p role="status" aria-live="polite" className="font-display font-black text-sm" data-testid="contador-invitados">
                Mostrando {shown} de {GUESTS.length} invitados
              </p>
            </div>

            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="lista-invitados">
              {GUESTS.map((g, i) => (
                <li key={g.slug} hidden={!visible[i]} className="rounded-2xl border-2 border-foreground bg-card p-5">
                  <h3 className="font-display font-black text-xl leading-tight tracking-[-0.02em]">
                    <Link to={guestPath(g.slug)} className={link}>{g.name}</Link>
                  </h3>
                  <p className="font-display font-black text-[11px] uppercase tracking-wider text-muted-foreground mt-2">
                    {g.episodes.length === 1 ? "1 episodio" : `${g.episodes.length} episodios`}
                    {g.kind === "agrupacion" ? " · Agrupación" : ""}
                  </p>
                  <p className="font-body text-sm text-foreground/85 leading-relaxed mt-3">{g.summary}</p>
                </li>
              ))}
            </ul>
            {shown === 0 && (
              <p className="mt-6 font-body text-foreground/85">Ningún invitado coincide con «{q.trim()}». Prueba con otro nombre o tema.</p>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Invitados;
