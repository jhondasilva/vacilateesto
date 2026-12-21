import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotFound from "./NotFound";
import {
  checkedLabel, cleanTitle, fichaPath, fichasByTheme, fichasFromFormat, FORMAT_PAGES, formatBySlug, formatJsonLd, formatTitle, formatUrl,
  videoDate, videoHref, videoThumb, type FormatVideo,
} from "@/data/formats";
import type { Ficha } from "@/data/fichas";

const link = "underline decoration-primary decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const h2 = "font-display font-black text-2xl sm:text-3xl tracking-[-0.03em] leading-tight";

const VideoCard = ({ v }: { v: FormatVideo }) => {
  const href = videoHref(v);
  const internal = href.startsWith("/");
  const title = cleanTitle(v.title);
  const body = (
    <>
      <img src={videoThumb(v.id)} alt="" width={480} height={360} loading="lazy" decoding="async" className="w-full aspect-video object-cover border-b-2 border-foreground" />
      <span className="block p-4">
        <span className="block text-xs font-bold uppercase tracking-widest text-muted-foreground">{videoDate(v.date)}{internal ? " · con transcripción" : ""}</span>
        <span className="block font-display font-black text-lg tracking-[-0.02em] leading-snug mt-1 group-hover:text-primary">{title}</span>
        {!internal && <span className="inline-flex items-center gap-1 text-sm text-muted-foreground mt-2"><ExternalLink className="w-3.5 h-3.5" aria-hidden="true" /> Ver en YouTube<span className="sr-only"> (abre en otra pestaña)</span></span>}
      </span>
    </>
  );
  const cls = "group block h-full rounded-2xl border-2 border-foreground bg-card overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";
  return internal ? <Link to={href} className={cls}>{body}</Link> : <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{body}</a>;
};

const FichaList = ({ fichas }: { fichas: Ficha[] }) => (
  <ul className="grid gap-4 sm:grid-cols-2 mt-5">
    {fichas.map((f) => (
      <li key={f.slug} className="rounded-2xl border-2 border-foreground bg-card p-5">
        <h3 className="font-display font-black text-lg tracking-[-0.02em] leading-snug"><Link to={fichaPath(f.slug)} className={link}>{f.title}</Link></h3>
        <p className="font-body text-base text-foreground/80 leading-relaxed mt-2">{f.question}</p>
      </li>
    ))}
  </ul>
);

const FormatPage = ({ slug }: { slug: string }) => {
  const format = formatBySlug(slug);
  if (!format) return <NotFound />;
  const url = formatUrl(format);
  const title = formatTitle(format);
  const own = fichasFromFormat(format);
  const themed = fichasByTheme(format);
  const others = FORMAT_PAGES.filter((f) => f.slug !== format.slug);
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={format.description} />
        <link rel="canonical" href={url} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={format.description} />
        <script type="application/ld+json">{JSON.stringify(formatJsonLd(format))}</script>
      </Helmet>
      <Header />
      <main>
        <header className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-12 sm:pt-32 sm:pb-14">
          <div className="container mx-auto px-4 max-w-5xl">
            <nav aria-label="Ruta de navegación" className="mb-6 font-body text-sm text-background/70">
              <Link to="/" className="hover:text-primary">Inicio</Link> · <Link to="/biblioteca#explorar-formatos" className="hover:text-primary">Formatos</Link>
            </nav>
            <p className="inline-flex px-3 py-1.5 mb-5 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-[10px] uppercase tracking-widest">{format.kicker}</p>
            <h1 className="font-display font-black text-3xl sm:text-5xl tracking-[-0.04em] leading-[1.02] max-w-4xl">{format.h1}</h1>
          </div>
        </header>

        <div className="container mx-auto px-4 max-w-5xl py-10 sm:py-12 space-y-12">
          <section aria-label="Presentación" className="max-w-3xl font-body text-base sm:text-lg leading-relaxed space-y-4" data-testid="formato-intro">
            {format.intro.map((p) => <p key={p}>{p}</p>)}
          </section>

          {format.research && (
            <section aria-labelledby="trabajos">
              <h2 id="trabajos" className={h2}>Trabajos publicados</h2>
              <ul className="grid gap-4 sm:grid-cols-2 mt-5" data-testid="formato-investigaciones">
                {format.research.map((r) => (
                  <li key={r.href + r.title} className="rounded-2xl border-2 border-foreground bg-card p-5">
                    <h3 className="font-display font-black text-xl tracking-[-0.02em] leading-snug"><Link to={r.href} className={link}>{r.title}</Link></h3>
                    <p className="font-body text-base text-foreground/80 leading-relaxed mt-2">{r.text}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {own.length > 0 && (
            <section aria-labelledby="fichas-formato">
              <h2 id="fichas-formato" className={h2}>Fichas que salen de {format.name}</h2>
              <p className="font-body text-base text-foreground/80 mt-2 max-w-3xl">Cada ficha cita un fragmento literal de un video de esta lista, con su enlace para comprobarlo.</p>
              <div data-testid="formato-fichas"><FichaList fichas={own} /></div>
            </section>
          )}

          {format.lists.map((l) => (
            <section key={l.title} aria-labelledby={`lista-${l.title}`} data-testid="formato-lista">
              <h2 id={`lista-${l.title}`} className={h2}>{format.lists.length > 1 ? l.name : `Videos recientes de ${l.name}`}</h2>
              <p className="font-body text-base text-foreground/80 mt-2 max-w-3xl">
                {l.videos.length < l.total ? `Los ${l.videos.length} más recientes de ${l.total} videos públicos` : `${l.total} videos públicos`} de la lista oficial «{l.title}», comprobada el {checkedLabel()}.
              </p>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-5">
                {l.videos.map((v) => <li key={v.id}><VideoCard v={v} /></li>)}
              </ul>
              <p className="font-body text-base font-semibold mt-5">
                <a href={l.href} target="_blank" rel="noopener noreferrer" className={link}>Ver la lista completa de {l.name} en YouTube<span className="sr-only"> (abre en otra pestaña)</span></a>
              </p>
            </section>
          ))}

          {themed.length > 0 && (
            <section aria-labelledby="fichas-tema">
              <h2 id="fichas-tema" className={h2}>{own.length ? "Más fichas del tema en la biblioteca" : "Del mismo tema en la biblioteca"}</h2>
              <p className="font-body text-base text-foreground/80 mt-2 max-w-3xl">Fichas de la biblioteca sobre el mismo tema. Pueden venir de otros formatos del canal.</p>
              <FichaList fichas={themed} />
            </section>
          )}

          <section aria-labelledby="sigue" className="grid gap-8 sm:grid-cols-2">
            <div>
              <h2 id="sigue" className="font-display font-black text-xl tracking-[-0.02em]">Sigue por aquí</h2>
              <ul className="mt-3 space-y-2 font-body text-base">
                {format.links.map((r) => <li key={r.href}><Link to={r.href} className={link}>{r.label}</Link></li>)}
              </ul>
            </div>
            <nav aria-labelledby="otros-formatos">
              <h2 id="otros-formatos" className="font-display font-black text-xl tracking-[-0.02em]">Otros formatos</h2>
              <ul className="mt-3 space-y-2 font-body text-base">
                {others.map((f) => <li key={f.slug}><Link to={f.path} className={link}>{f.name}</Link></li>)}
                <li><Link to="/hosts" className={link}>Juan y Jhon, los conductores</Link></li>
              </ul>
            </nav>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default FormatPage;
