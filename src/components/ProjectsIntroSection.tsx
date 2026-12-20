import { Link } from "react-router-dom";
import { ArrowUpRight, Sparkles } from "lucide-react";
import StickerMarquee from "@/components/StickerMarquee";
import StickerHeader from "@/components/StickerHeader";

const TICKER = ["PROYECTOS", "★", "DOCUMENTALES", "✦", "DEPORTES", "★", "EXPERIENCIAS", "✦"];
const PROJECTS = [
  { name: "FALI", note: "Ideas · 2026", text: "Qué le pasa a una idea cuando la tecnología nos hace esperar.", href: "/fali" },
  { name: "Pelotica de Goma", note: "Deportes", text: "La liga de pelotica de calle y sus jornadas.", href: "https://www.peloticadegoma.com" },
  { name: "Guerra de Comerciales", note: "Cultura popular", text: "El torneo de los comerciales venezolanos que más recordamos.", href: "/#guerra-comerciales" },
  { name: "Rutas del Ramen y del BBQ", note: "Gastronomía", text: "Recorridos por restaurantes de Caracas y Houston.", href: "/#rutas" },
  { name: "El Podcast Eterno", note: "Archivo · 2022", text: "40 horas, 16 minutos y 22 segundos de transmisión en julio de 2022.", href: "/podcast-eterno" },
  { name: "Vacílate El Fútbol", note: "Archivo · Mundial 2026", text: "La cobertura del Mundial 2026, guardada como archivo.", href: "/vacilate-el-futbol" },
];
const card =
  "group flex h-full flex-col rounded-3xl border-2 border-foreground bg-background p-5 sm:p-6 hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";

const ProjectsIntroSection = () => (
  <section id="proyectos" className="relative overflow-hidden bg-background pt-0 pb-16 md:pb-20" aria-labelledby="proyectos-title" itemScope itemType="https://schema.org/WebPageElement">
    <meta itemProp="name" content="Proyectos de Vacílate Esto" />
    <meta itemProp="description" content="Proyectos de Vacílate Esto: FALI, Pelotica de Goma, Guerra de Comerciales, las Rutas del Ramen y del BBQ, El Podcast Eterno y el archivo de la cobertura del Mundial 2026." />
    <meta itemProp="url" content="https://www.vacilateesto.com/#proyectos" />

    <StickerMarquee items={TICKER} variant="dark" className="mb-16 md:mb-20" />

    <div className="container mx-auto px-4">
      <StickerHeader
        titleId="proyectos-title"
        badge="Más que un podcast"
        badgeIcon={Sparkles}
        title="los"
        highlight="proyectos"
        description="Documentales, deportes y experiencias que nacieron de las mismas ganas de contar historias."
      />
      <ul className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto" data-testid="proyectos-home">
        {PROJECTS.map((p, i) => {
          const inner = (
            <>
              <span className="font-display font-black text-[10px] uppercase tracking-widest text-primary">{p.note}</span>
              <span className="font-display font-black text-xl tracking-tight leading-tight mt-1 group-hover:text-primary transition-colors">{p.name}</span>
              <span className="font-body text-sm text-muted-foreground leading-relaxed mt-2 flex-1">{p.text}</span>
              <ArrowUpRight className="w-4 h-4 mt-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
            </>
          );
          const cls = `${card} sticker-shadow-${i % 2 === 0 ? "primary" : "accent"}`;
          return (
            <li key={p.name}>
              {p.href.startsWith("http") ? (
                <a href={p.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}<span className="sr-only"> (abre en otra pestaña)</span></a>
              ) : p.href.startsWith("/#") ? (
                <a href={p.href.slice(1)} className={cls}>{inner}</a>
              ) : (
                <Link to={p.href} className={cls}>{inner}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  </section>
);

export default ProjectsIntroSection;
