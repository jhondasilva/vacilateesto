import { Link } from "react-router-dom";
import { ArrowUpRight, LibraryBig } from "lucide-react";
import StickerMarquee from "@/components/StickerMarquee";
import StickerHeader from "@/components/StickerHeader";
import ChannelFormats from "@/components/ChannelFormats";
import { BIBLIOTECA_PATH, bibliotecaPath, COLLECTION_NAME, LIBRARY_THEMES } from "@/data/biblioteca";
import { AREAS, fichaPath, mixedByArea } from "@/data/fichas";

const TICKER = ["BIBLIOTECA DE VACÍLATE ESTO", "★", "HISTORIAS", "✦", "GASTRONOMÍA", "★", "VIAJES", "✦", "DEPORTES", "★", "MARKETING", "✦", "CULTURA POP", "★"];
/** Fichas a la vista por área en la portada: la misma cantidad para cada una. */
const PER_AREA = 3;

const BibliotecaHomeSection = () => (
  <section id="biblioteca" className="relative overflow-hidden bg-background pt-0 pb-20 md:pb-28" aria-labelledby="biblioteca-title" itemScope itemType="https://schema.org/WebPageElement">
    <meta itemProp="name" content="Biblioteca de Vacílate Esto" />
    <meta itemProp="description" content="Fichas de Venezuela y del mundo sobre historias, gastronomía, viajes, deportes, marketing y cultura pop, y una colección de nueve temas con fragmentos reales de las conversaciones de Vacílate Esto." />
    <meta itemProp="url" content="https://www.vacilateesto.com/#biblioteca" />
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      <div className="absolute top-1/4 -left-32 w-[32rem] h-[32rem] bg-accent/15 rounded-full blur-[140px]" />
      <div className="absolute bottom-0 -right-32 w-[32rem] h-[32rem] bg-primary/15 rounded-full blur-[140px]" />
    </div>

    <StickerMarquee items={TICKER} variant="accent" className="mb-16 md:mb-20" reverse />

    <div className="container mx-auto px-4 relative z-10">
      <StickerHeader
        titleId="biblioteca-title"
        badge="Biblioteca"
        badgeIcon={LibraryBig}
        title="la biblioteca de"
        highlight="vacílate esto"
        description="Lo que hemos contado sobre Venezuela y el mundo: historias, comida, viajes, deportes, marketing y cultura pop. Cada ficha responde una pregunta y te lleva al minuto del video."
      />

      <nav aria-label="Explorar desde la portada" className="flex flex-wrap justify-center gap-x-6 gap-y-3 mb-8 font-body font-bold">
        <a href="#biblioteca-temas-home" className="underline decoration-primary underline-offset-4 hover:text-primary">Explorar por tema</a>
        <a href="#biblioteca-formatos-home" className="underline decoration-primary underline-offset-4 hover:text-primary">Explorar por formato</a>
      </nav>
      <h2 id="biblioteca-temas-home" className="scroll-mt-24 max-w-6xl mx-auto mb-5 font-display font-black text-2xl sm:text-3xl">Explorar por tema</h2>
      <ul className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto" data-testid="biblioteca-home">
        {AREAS.map((a, i) => (
          <li key={a.slug} className={`flex h-full flex-col rounded-3xl border-2 border-foreground bg-background p-5 sm:p-6 sticker-shadow-${i % 2 === 0 ? "primary" : "accent"}`}>
            <h3 className="font-display font-black text-2xl tracking-tight leading-tight">
              <Link to={`${BIBLIOTECA_PATH}#${a.slug}`} className="hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">{a.name}</Link>
            </h3>
            <p className="font-body text-sm text-muted-foreground leading-relaxed mt-2">{a.summary}</p>
            <ul className="mt-4 space-y-2 font-body text-sm sm:text-base">
              {mixedByArea(a.slug).slice(0, PER_AREA).map((f) => (
                <li key={f.slug}>
                  <Link to={fichaPath(f.slug)} className="group inline-flex items-start gap-1 underline decoration-primary decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                    {f.title}
                    <ArrowUpRight className="w-3.5 h-3.5 mt-1 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
        <li className="sm:col-span-2 rounded-3xl border-2 border-foreground bg-background p-5 sm:p-6">
        <p className="font-display font-black text-[10px] uppercase tracking-widest text-muted-foreground">Colección</p>
        <h3 className="font-display font-black text-xl sm:text-2xl tracking-tight mt-1">{COLLECTION_NAME}</h3>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-body text-sm sm:text-base">
          {LIBRARY_THEMES.map((t) => (
            <Link key={t.slug} to={bibliotecaPath(t.slug)} className="underline decoration-primary decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">{t.name}</Link>
          ))}
        </p>
        </li>
      </ul>

      <div className="max-w-6xl mx-auto mt-12"><ChannelFormats id="biblioteca-formatos-home" /></div>

      <p className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 font-body font-semibold text-sm sm:text-base">
        <Link to={BIBLIOTECA_PATH} className="underline decoration-primary decoration-2 underline-offset-4 hover:text-primary">Entrar a la biblioteca</Link>
        <Link to="/temas" className="underline decoration-primary decoration-2 underline-offset-4 hover:text-primary">Todos los temas del archivo</Link>
        <Link to="/venezolanidad" className="underline decoration-primary decoration-2 underline-offset-4 hover:text-primary">¿Qué tiene de venezolano echar un cuento?</Link>
      </p>
    </div>
  </section>
);

export default BibliotecaHomeSection;
