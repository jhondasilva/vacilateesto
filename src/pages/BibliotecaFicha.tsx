import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/seo";
import { BIBLIOTECA_NAME, BIBLIOTECA_PATH, fragmentClock, fragmentDate } from "@/data/biblioteca";
import { areaBySlug, fichaLabel, FICHA_NOTE, fichaDescription, fichaFragmentUrl, fichaJsonLd, fichaPath, fichasByArea, fichaTitle, videoTitle, type Ficha } from "@/data/fichas";

const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const h2 = "font-display font-black text-2xl sm:text-3xl tracking-[-0.03em] leading-tight";

const BibliotecaFicha = ({ ficha }: { ficha: Ficha }) => {
  const area = areaBySlug(ficha.area);
  const url = `${SITE}${fichaPath(ficha.slug)}`;
  const title = fichaTitle(ficha);
  const description = fichaDescription(ficha);
  const siblings = fichasByArea(ficha.area).filter((f) => f.slug !== ficha.slug);
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <script type="application/ld+json">{JSON.stringify(fichaJsonLd(ficha))}</script>
      </Helmet>
      <Header />
      <main>
        <article>
          <header className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-12 sm:pt-32 sm:pb-14">
            <div className="container mx-auto px-4 max-w-3xl">
              <nav aria-label="Ruta de navegación" className="mb-6 font-body text-sm text-background/70">
                <Link to="/" className="hover:text-primary">Inicio</Link> · <Link to={BIBLIOTECA_PATH} className="hover:text-primary">{BIBLIOTECA_NAME}</Link> ·{" "}
                <Link to={`${BIBLIOTECA_PATH}#${area.slug}`} className="hover:text-primary">{area.name}</Link>
              </nav>
              <p className="inline-flex px-3 py-1.5 mb-5 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-[10px] uppercase tracking-widest">
                {fichaLabel(ficha)}
              </p>
              <h1 className="font-display font-black text-3xl sm:text-5xl tracking-[-0.04em] leading-[1.02]">{ficha.title}</h1>
            </div>
          </header>

          <div className="container mx-auto px-4 max-w-3xl py-10 sm:py-12 space-y-10 font-body text-base sm:text-lg leading-relaxed">
            <section aria-labelledby="respuesta" className="rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
              <h2 id="respuesta" className="font-display font-black text-xl sm:text-2xl tracking-[-0.02em] leading-tight">{ficha.question}</h2>
              <p className="mt-3 text-foreground/90" data-testid="respuesta">{ficha.answer}</p>
            </section>

            <section aria-labelledby="como-lo-contamos">
              <h2 id="como-lo-contamos" className={h2}>Cómo lo contamos</h2>
              <p className="mt-4">{ficha.entry}</p>
              {ficha.explanation.map((p) => <p key={p} className="mt-4">{p}</p>)}
            </section>

            <section aria-labelledby="en-la-mesa">
              <h2 id="en-la-mesa" className={h2}>En la mesa</h2>
              <p className="mt-4">{ficha.anecdote}</p>
            </section>

            <section aria-labelledby="fragmentos">
              <h2 id="fragmentos" className={h2}>Tal como se dijo</h2>
              <ol className="mt-5 grid gap-5" data-testid="fragmentos-ficha">
                {ficha.fragments.map((f) => (
                  <li key={`${f.id}-${f.t}`} className="rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      {f.kind === "episodio" ? "Episodio" : "Short"} · {fragmentDate(f.date)} · minuto {fragmentClock(f.t)}
                    </p>
                    <h3 className="font-display font-black text-lg sm:text-xl tracking-[-0.02em] leading-snug mt-2">
                      {f.kind === "episodio" ? <Link to={`/episodios/${f.id}`} className={link}>{videoTitle(f.title)}</Link> : videoTitle(f.title)}
                    </h3>
                    <blockquote className="text-base text-foreground/90 leading-relaxed mt-3 border-l-4 border-primary pl-4">{f.x}</blockquote>
                    <a href={fichaFragmentUrl(f)} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-semibold text-base mt-4 ${link}`}>
                      <Play className="w-4 h-4" aria-hidden="true" /> Ver en YouTube desde el minuto {fragmentClock(f.t)}
                      <span className="sr-only"> de {videoTitle(f.title)} (abre en otra pestaña)</span>
                    </a>
                  </li>
                ))}
              </ol>
              <p className="text-sm text-muted-foreground mt-4">{FICHA_NOTE}</p>
              {ficha.disclosure && <p className="text-sm text-muted-foreground mt-2" data-testid="transparencia">{ficha.disclosure}</p>}
            </section>

            <section aria-labelledby="relacionados" className="grid gap-8 sm:grid-cols-2">
              <div>
                <h2 id="relacionados" className="font-display font-black text-xl tracking-[-0.02em]">Sigue por aquí</h2>
                <ul className="mt-3 space-y-2 text-base">
                  {ficha.related.map((r) => (
                    <li key={r.href}>
                      {r.href.startsWith("http") ? <a href={r.href} target="_blank" rel="noopener noreferrer" className={link}>{r.label}</a> : <Link to={r.href} className={link}>{r.label}</Link>}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="font-display font-black text-xl tracking-[-0.02em]">Más fichas de {area.name}</h2>
                <ul className="mt-3 space-y-2 text-base">
                  {siblings.slice(0, 5).map((f) => <li key={f.slug}><Link to={fichaPath(f.slug)} className={link}>{f.title}</Link></li>)}
                  <li><Link to={BIBLIOTECA_PATH} className={`font-semibold ${link}`}>Toda la biblioteca</Link></li>
                </ul>
              </div>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default BibliotecaFicha;
