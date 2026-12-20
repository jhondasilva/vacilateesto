import { Link } from "react-router-dom";
import { ArrowUpRight, LibraryBig } from "lucide-react";
import StickerMarquee from "@/components/StickerMarquee";
import StickerHeader from "@/components/StickerHeader";
import { BIBLIOTECA_PATH, bibliotecaPath, LIBRARY_THEMES } from "@/data/biblioteca";

const TICKER = ["BIBLIOTECA DIGITAL", "★", "VENEZOLANIDAD", "✦", "FRAGMENTOS CON MINUTO", "★", "NUEVE TEMAS", "✦"];

const BibliotecaHomeSection = () => (
  <section id="biblioteca" className="relative overflow-hidden bg-background pt-0 pb-20 md:pb-28" aria-labelledby="biblioteca-title" itemScope itemType="https://schema.org/WebPageElement">
    <meta itemProp="name" content="Biblioteca digital de la venezolanidad" />
    <meta itemProp="description" content="Nueve temas con fragmentos reales de las conversaciones de Vacílate Esto: historia de Venezuela, identidad, personajes, gastronomía, leyendas, nostalgia, mundo, ciencia y publicidad." />
    <meta itemProp="url" content="https://www.vacilateesto.com/#biblioteca" />
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      <div className="absolute top-1/4 -left-32 w-[32rem] h-[32rem] bg-accent/15 rounded-full blur-[140px]" />
      <div className="absolute bottom-0 -right-32 w-[32rem] h-[32rem] bg-primary/15 rounded-full blur-[140px]" />
    </div>

    <StickerMarquee items={TICKER} variant="accent" className="mb-16 md:mb-20" reverse />

    <div className="container mx-auto px-4 relative z-10">
      <StickerHeader
        titleId="biblioteca-title"
        badge="Temas"
        badgeIcon={LibraryBig}
        title="biblioteca de la"
        highlight="venezolanidad"
        description="Lo que hemos conversado sobre Venezuela y el mundo, ordenado por tema. Cada fragmento sale de la transcripción y te lleva al minuto exacto."
      />

      <ul className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto" data-testid="biblioteca-home">
        {LIBRARY_THEMES.map((t, i) => (
          <li key={t.slug}>
            <Link
              to={bibliotecaPath(t.slug)}
              className={`group flex h-full flex-col rounded-3xl border-2 border-foreground bg-background p-5 sm:p-6 hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sticker-shadow-${i % 2 === 0 ? "primary" : "accent"}`}
            >
              <h3 className="font-display font-black text-xl tracking-tight leading-tight group-hover:text-primary transition-colors">{t.name}</h3>
              <p className="font-body text-sm text-muted-foreground leading-relaxed mt-2 flex-1">{t.summary}</p>
              <span className="mt-4 inline-flex items-center gap-1 font-display font-black text-[10px] uppercase tracking-widest">
                {t.total} fragmentos <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 font-body font-semibold text-sm sm:text-base">
        <Link to={BIBLIOTECA_PATH} className="underline decoration-primary decoration-2 underline-offset-4 hover:text-primary">Entrar a la biblioteca</Link>
        <Link to="/temas" className="underline decoration-primary decoration-2 underline-offset-4 hover:text-primary">Todos los temas del archivo</Link>
        <Link to="/venezolanidad" className="underline decoration-primary decoration-2 underline-offset-4 hover:text-primary">¿Qué tiene de venezolano echar un cuento?</Link>
      </p>
    </div>
  </section>
);

export default BibliotecaHomeSection;
