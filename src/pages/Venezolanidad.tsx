import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EditorialBlocks from "@/components/EditorialBlocks";
import { DEFAULT_OG_IMAGE, SITE } from "@/lib/seo";
import {
  CUENTOS, cuentoPath, episodePath, GUIDE, GUIDE_LINKS, guideJsonLd, minuteLabel, POSITIONING, VENEZOLANIDAD_PATH, youtubeAt,
} from "@/data/venezolanidad";

const URL_PAGE = `${SITE}${VENEZOLANIDAD_PATH}`;
const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const paragraph = "font-body text-base sm:text-lg text-foreground/85 leading-relaxed mt-4";
const heading = "font-display font-black text-3xl sm:text-4xl tracking-[-0.035em] leading-tight";

const Venezolanidad = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>{GUIDE.seoTitle}</title>
      <meta name="description" content={GUIDE.description} />
      <link rel="canonical" href={URL_PAGE} />
      <meta property="og:type" content="article" />
      <meta property="og:url" content={URL_PAGE} />
      <meta property="og:title" content={GUIDE.seoTitle} />
      <meta property="og:description" content={GUIDE.description} />
      <meta property="og:image" content={DEFAULT_OG_IMAGE} />
      <meta name="twitter:title" content={GUIDE.seoTitle} />
      <meta name="twitter:description" content={GUIDE.description} />
      <script type="application/ld+json">{JSON.stringify(guideJsonLd())}</script>
    </Helmet>
    <Header />
    <main>
      <section className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-14 sm:pt-32 sm:pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <nav aria-label="Ruta de navegación" className="mb-6 font-body text-sm text-background/70">
            <Link to="/" className="hover:text-primary">Inicio</Link>
          </nav>
          <p className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-xs uppercase tracking-widest">
            <MessageCircle className="w-4 h-4" aria-hidden="true" /> Guía editorial
          </p>
          <h1 className="font-display font-black text-4xl sm:text-6xl tracking-[-0.045em] leading-[0.98]">{GUIDE.h1}</h1>
          <p className="font-body text-background/85 text-base sm:text-xl leading-relaxed mt-6" data-testid="posicionamiento">{POSITIONING}</p>
          <p className="font-body text-background/65 text-sm sm:text-base leading-relaxed mt-4">{GUIDE.audienceNote}</p>
        </div>
      </section>

      <section aria-labelledby="echar-un-cuento" className="pt-14 sm:pt-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 id="echar-un-cuento" className={heading}>Un cuento se echa</h2>
          <EditorialBlocks blocks={GUIDE.cuento} pClass={paragraph} linkClass={link} />
        </div>
      </section>

      <section aria-labelledby="tres-cuentos" className="pt-14 sm:pt-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 id="tres-cuentos" className={heading}>Tres cuentos para la sobremesa</h2>
          <ul className="grid gap-5 mt-6" data-testid="lista-cuentos">
            {CUENTOS.map((c) => (
              <li key={c.slug} className="rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
                <h3 className="font-display font-black text-2xl tracking-[-0.03em] leading-tight">
                  <Link to={cuentoPath(c.slug)} className={link}>{c.h1}</Link>
                </h3>
                <p className="font-body text-base text-foreground/85 leading-relaxed mt-3">{c.excerpt}</p>
                <p className="font-body text-sm text-muted-foreground mt-3">
                  {c.sources.map((s, i) => (
                    <span key={s.videoId}>
                      {i > 0 ? " · " : ""}
                      <Link to={episodePath(s.videoId)} className={link}>{s.title}</Link>,{" "}
                      <a href={youtubeAt(s.videoId, s.start)} target="_blank" rel="noopener noreferrer" className={link}>
                        minuto {minuteLabel(s.start)}
                      </a>
                    </span>
                  ))}
                </p>
                <Link to={cuentoPath(c.slug)} className={`inline-flex items-center gap-1.5 font-semibold mt-4 ${link}`}>
                  Leer el cuento <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  <span className="sr-only">: {c.h1}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="valentina-quintero" className="pt-14 sm:pt-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 id="valentina-quintero" className={heading}>Cómo armaba el cuento Valentina Quintero</h2>
          <EditorialBlocks blocks={GUIDE.valentina} pClass={paragraph} linkClass={link} />
        </div>
      </section>

      <section aria-labelledby="metodo" className="py-14 sm:py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 id="metodo" className={heading}>De dónde salen estos textos</h2>
          <EditorialBlocks blocks={GUIDE.method} pClass={paragraph} linkClass={link} />
          <h2 id="seguir" className={`${heading} mt-12`}>Sigue por aquí</h2>
          <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2 font-body text-base mt-5">
            {GUIDE_LINKS.map((l) => (
              <li key={l.href}><Link to={l.href} className={`font-semibold ${link}`}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </section>
    </main>
    <Footer />
  </div>
);

export default Venezolanidad;
