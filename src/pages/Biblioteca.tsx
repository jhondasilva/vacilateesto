import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, LibraryBig } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/seo";
import { BIBLIOTECA_DESCRIPTION, BIBLIOTECA_NAME, BIBLIOTECA_NOTE, BIBLIOTECA_PATH, bibliotecaJsonLd, bibliotecaPath, LIBRARY_THEMES } from "@/data/biblioteca";

const URL_PAGE = `${SITE}${BIBLIOTECA_PATH}`;
const TITLE = `${BIBLIOTECA_NAME} | Vacílate Esto`;
const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";

const Biblioteca = () => (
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
            <LibraryBig className="w-4 h-4" aria-hidden="true" /> {LIBRARY_THEMES.length} temas
          </p>
          <h1 className="font-display font-black text-4xl sm:text-6xl tracking-[-0.045em] leading-[0.98]">{BIBLIOTECA_NAME}</h1>
          <p className="font-body text-background/80 text-base sm:text-xl leading-relaxed mt-6 max-w-3xl">{BIBLIOTECA_DESCRIPTION}</p>
          <p className="font-body text-background/60 text-sm leading-relaxed mt-4 max-w-3xl">{BIBLIOTECA_NOTE}</p>
        </div>
      </section>

      <section aria-labelledby="temas-biblioteca" className="py-14 sm:py-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 id="temas-biblioteca" className="sr-only">Temas de la biblioteca</h2>
          <ul className="grid gap-5 sm:grid-cols-2" data-testid="temas-biblioteca">
            {LIBRARY_THEMES.map((t) => (
              <li key={t.slug} className="rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
                <h3 className="font-display font-black text-2xl tracking-[-0.03em] leading-tight">
                  <Link to={bibliotecaPath(t.slug)} className={link}>{t.name}</Link>
                </h3>
                <p className="font-body text-base text-foreground/85 leading-relaxed mt-3">{t.summary}</p>
                <p className="font-body text-sm text-muted-foreground mt-3">
                  {t.total} fragmentos · {t.episodeCount} episodios{t.shortCount ? ` · ${t.shortCount} shorts` : ""}
                </p>
                {t.preview[0] && (
                  <p className="font-body text-sm text-foreground/75 leading-relaxed mt-3 border-l-4 border-primary pl-3 line-clamp-3">{t.preview[0].x}</p>
                )}
                <Link to={bibliotecaPath(t.slug)} className={`inline-flex items-center gap-1.5 font-semibold mt-4 ${link}`}>
                  Abrir el tema <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  <span className="sr-only">: {t.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="flex flex-wrap gap-x-6 gap-y-2 font-body text-base mt-10">
            <Link to="/buscador" className={`font-semibold ${link}`}>Buscar cualquier palabra en los episodios</Link>
            <Link to="/temas" className={`font-semibold ${link}`}>Todos los temas del archivo</Link>
            <Link to="/venezolanidad" className={`font-semibold ${link}`}>¿Qué tiene de venezolano echar un cuento?</Link>
            <Link to="/blog" className={`font-semibold ${link}`}>Blog</Link>
          </p>
        </div>
      </section>
    </main>
    <Footer />
  </div>
);

export default Biblioteca;
