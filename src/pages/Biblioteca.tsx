import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, LibraryBig } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/seo";
import {
  BIBLIOTECA_DESCRIPTION, BIBLIOTECA_NAME, BIBLIOTECA_NOTE, BIBLIOTECA_TITLE, BIBLIOTECA_PATH, bibliotecaJsonLd, bibliotecaPath, COLLECTION_DESCRIPTION, COLLECTION_NAME, LIBRARY_THEMES,
} from "@/data/biblioteca";
import { AREAS, FICHAS, fichaPath, fichasByArea, fichasByScope, fichaLabel, SCOPES, type ScopeSlug } from "@/data/fichas";
import { EXPLORE_LINKS, YOUTUBE_FORMATS } from "@/data/bibliotecaExtras";

const URL_PAGE = `${SITE}${BIBLIOTECA_PATH}`;
const TITLE = BIBLIOTECA_TITLE;
const SCOPE_PARAM = "ambito";
const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const TOTAL_FRAGMENTS = LIBRARY_THEMES.reduce((n, t) => n + t.total, 0);

const Biblioteca = () => {
  const [params, setParams] = useSearchParams();
  const scope = SCOPES.find((s) => s.slug === params.get(SCOPE_PARAM))?.slug as ScopeSlug | undefined;
  const setScope = (next?: ScopeSlug) =>
    setParams((prev) => {
      const p = new URLSearchParams(prev);
      if (next) p.set(SCOPE_PARAM, next);
      else p.delete(SCOPE_PARAM);
      return p;
    }, { replace: true });
  const visible = (area: (typeof AREAS)[number]["slug"]) => fichasByArea(area).filter((f) => !scope || f.scope === scope);
  const chip = (active: boolean) =>
    `inline-flex rounded-full border-2 border-foreground px-4 py-2 font-display font-black text-xs uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${active ? "bg-foreground text-background" : "bg-background text-foreground hover:bg-primary hover:text-primary-foreground"}`;
  return (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>{TITLE}</title>
      <meta name="description" content={BIBLIOTECA_DESCRIPTION} />
      <link rel="canonical" href={URL_PAGE} />
      <meta property="og:url" content={URL_PAGE} />
      <meta property="og:title" content={TITLE} />
      <meta property="og:description" content={BIBLIOTECA_DESCRIPTION} />
      <script type="application/ld+json">{JSON.stringify(bibliotecaJsonLd())}</script>
    </Helmet>
    <Header />
    <main>
      <section className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-14 sm:pt-32 sm:pb-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <nav aria-label="Ruta de navegación" className="mb-6 font-body text-sm text-background/70">
            <Link to="/" className="hover:text-primary">Inicio</Link>
          </nav>
          <p className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-xs uppercase tracking-widest">
            <LibraryBig className="w-4 h-4" aria-hidden="true" /> {FICHAS.length} fichas · {AREAS.length} áreas · {LIBRARY_THEMES.length} temas de colección
          </p>
          <h1 className="font-display font-black text-4xl sm:text-6xl tracking-[-0.045em] leading-[0.98]">{BIBLIOTECA_NAME}</h1>
          <p className="font-body text-background/80 text-base sm:text-xl leading-relaxed mt-6 max-w-3xl">{BIBLIOTECA_DESCRIPTION}</p>
          <ul className="mt-7 flex flex-wrap gap-3" aria-label="Áreas de la biblioteca">
            {AREAS.map((a) => (
              <li key={a.slug}>
                <a href={`#${a.slug}`} className="inline-flex rounded-full border-2 border-background px-4 py-2 font-display font-black text-xs uppercase tracking-wider hover:bg-background hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  {a.name}
                </a>
              </li>
            ))}
            <li>
              <a href="#coleccion-venezolanidad" className="inline-flex rounded-full border-2 border-background bg-background text-foreground px-4 py-2 font-display font-black text-xs uppercase tracking-wider hover:bg-primary hover:text-primary-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                Colección de la venezolanidad
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-5xl py-14 sm:py-16 space-y-14" data-testid="areas-biblioteca">
        <div role="group" aria-label="Filtrar las fichas por ámbito" className="flex flex-wrap items-center gap-3" data-testid="filtro-ambito">
          <span className="font-body text-sm font-bold uppercase tracking-widest text-muted-foreground">Ámbito</span>
          <button type="button" aria-pressed={!scope} onClick={() => setScope()} className={chip(!scope)}>Todo ({FICHAS.length})</button>
          {SCOPES.map((s) => (
            <button key={s.slug} type="button" aria-pressed={scope === s.slug} onClick={() => setScope(s.slug)} className={chip(scope === s.slug)}>
              {s.name} ({fichasByScope(s.slug).length})
            </button>
          ))}
        </div>
        {AREAS.filter((a) => visible(a.slug).length).map((a) => (
          <section key={a.slug} id={a.slug} aria-labelledby={`area-${a.slug}`} className="scroll-mt-24">
            <h2 id={`area-${a.slug}`} className="font-display font-black text-3xl sm:text-4xl tracking-[-0.04em] leading-tight">{a.name}</h2>
            <p className="font-body text-base sm:text-lg text-foreground/80 leading-relaxed mt-2 max-w-3xl">{a.summary}</p>
            <ul className="grid gap-4 sm:grid-cols-2 mt-6">
              {visible(a.slug).map((f) => (
                <li key={f.slug} className="rounded-2xl border-2 border-foreground bg-card p-5">
                  <p className="font-body text-xs font-bold uppercase tracking-widest text-muted-foreground">{fichaLabel(f)}</p>
                  <h3 className="font-display font-black text-xl tracking-[-0.02em] leading-snug mt-1.5">
                    <Link to={fichaPath(f.slug)} className={link}>{f.title}</Link>
                  </h3>
                  <p className="font-body text-sm sm:text-base text-foreground/80 leading-relaxed mt-2">{f.question}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section id="coleccion-venezolanidad" aria-labelledby="coleccion-titulo" className="scroll-mt-24">
          <p className="font-body text-xs font-bold uppercase tracking-widest text-muted-foreground">Colección</p>
          <h2 id="coleccion-titulo" className="font-display font-black text-3xl sm:text-4xl tracking-[-0.04em] leading-tight mt-1">{COLLECTION_NAME}</h2>
          <p className="font-body text-base sm:text-lg text-foreground/80 leading-relaxed mt-2 max-w-3xl">
            {COLLECTION_DESCRIPTION} Son {LIBRARY_THEMES.length} temas y {TOTAL_FRAGMENTS} referencias.
          </p>
          <p className="font-body text-sm text-muted-foreground leading-relaxed mt-2 max-w-3xl">{BIBLIOTECA_NOTE}</p>
          <ul className="grid gap-5 sm:grid-cols-2 mt-6" data-testid="temas-biblioteca">
            {LIBRARY_THEMES.map((t) => (
              <li key={t.slug} className="rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
                <h3 className="font-display font-black text-2xl tracking-[-0.03em] leading-tight">
                  <Link to={bibliotecaPath(t.slug)} className={link}>{t.name}</Link>
                </h3>
                <p className="font-body text-base text-foreground/85 leading-relaxed mt-3">{t.summary}</p>
                <p className="font-body text-sm text-muted-foreground mt-3">
                  {t.total} fragmentos · {t.episodeCount} episodios{t.shortCount ? ` · ${t.shortCount} shorts` : ""}
                </p>
                <Link to={bibliotecaPath(t.slug)} className={`inline-flex items-center gap-1.5 font-semibold mt-4 ${link}`}>
                  Abrir el tema <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  <span className="sr-only">: {t.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="mas-por-explorar">
          <h2 id="mas-por-explorar" className="font-display font-black text-2xl sm:text-3xl tracking-[-0.03em]">Más de gastronomía, viajes y deportes</h2>
          <p className="font-body text-base text-foreground/80 leading-relaxed mt-2 max-w-3xl">
            Además de sus fichas, estos tres asuntos tienen temas enteros en el archivo de episodios.
          </p>
          <ul className="grid gap-4 sm:grid-cols-3 mt-5" data-testid="explorar-biblioteca">
            {EXPLORE_LINKS.map((g) => (
              <li key={g.name} className="rounded-2xl border-2 border-foreground bg-card p-5">
                <h3 className="font-display font-black text-xl tracking-[-0.02em]">{g.name}</h3>
                <ul className="mt-3 space-y-2 font-body text-base">
                  {g.links.map((l) => <li key={l.href}><Link to={l.href} className={link}>{l.label}</Link></li>)}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="formatos-youtube">
          <h2 id="formatos-youtube" className="font-display font-black text-2xl sm:text-3xl tracking-[-0.03em]">De dónde sale el material</h2>
          <p className="font-body text-base text-foreground/80 leading-relaxed mt-2 max-w-3xl">
            Todo viene del canal de YouTube de Vacílate Esto, en los formatos que el canal publica.
          </p>
          <dl className="grid gap-4 sm:grid-cols-3 mt-5" data-testid="formatos-youtube">
            {YOUTUBE_FORMATS.map((f) => (
              <div key={f.name} className="rounded-2xl border-2 border-foreground bg-card p-5">
                <dt className="font-display font-black text-xl tracking-[-0.02em]">{f.name}</dt>
                <dd className="font-body text-base text-foreground/80 leading-relaxed mt-2">{f.text}</dd>
                <dd className="font-body text-base mt-3"><Link to={f.href} className={`font-semibold ${link}`}>{f.cta}</Link></dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="flex flex-wrap gap-x-6 gap-y-2 font-body text-base">
          <Link to="/buscador" className={`font-semibold ${link}`}>Buscar cualquier palabra en los episodios</Link>
          <Link to="/temas" className={`font-semibold ${link}`}>Todos los temas del archivo</Link>
          <Link to="/venezolanidad" className={`font-semibold ${link}`}>¿Qué tiene de venezolano echar un cuento?</Link>
          <Link to="/blog" className={`font-semibold ${link}`}>Blog</Link>
        </p>
      </div>
    </main>
    <Footer />
  </div>
  );
};

export default Biblioteca;
