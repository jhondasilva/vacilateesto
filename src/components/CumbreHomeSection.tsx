import { Link } from "react-router-dom";
import { ArrowUpRight, Mountain, Play } from "lucide-react";
import StickerMarquee from "@/components/StickerMarquee";
import logoCumbre from "@/assets/logo-podcast-cumbre.avif";
import { CUMBRE_FINAL, CUMBRE_FINAL_CTA, CUMBRE_FINAL_EMBED, CUMBRE_FINAL_FROM_START, CUMBRE_PATH } from "@/data/cumbre";

const TICKER = ["PODCAST EN LA CUMBRE", "★", "LO LOGRAMOS", "✦", "NAIGUATÁ · RORAIMA · BOLÍVAR", "★", "TRILOGÍA COMPLETA", "✦"];
const LINKS = [
  { label: "Los tres episodios", href: `${CUMBRE_PATH}#episodios` },
  { label: "La crónica del Pico Bolívar", href: "/blog/podcast-en-la-cumbre-pico-bolivar-cronica" },
  { label: "Historias de Los Nevados", href: "/blog/los-nevados-merida-historias" },
];
const pill =
  "group inline-flex items-center gap-1.5 rounded-full border-2 border-background px-4 py-2.5 font-display font-black text-xs uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";

const CumbreHomeSection = () => (
  <section id="cumbre" className="relative overflow-hidden bg-foreground text-background pt-0 pb-20 md:pb-28" aria-labelledby="cumbre-title" itemScope itemType="https://schema.org/WebPageElement">
    <meta itemProp="name" content="Podcast en la Cumbre: lo logramos" />
    <meta itemProp="description" content="Podcast en la Cumbre cerró su trilogía: Naiguatá, Roraima y Pico Bolívar. El episodio final, con bienvenida en la cima y conversación en el Campamento Albornoz, ya está publicado." />
    <meta itemProp="url" content="https://www.vacilateesto.com/#cumbre" />

    <StickerMarquee items={TICKER} variant="primary" className="mb-16 md:mb-20" />

    <div className="container mx-auto px-4">
      <div className="grid lg:grid-cols-12 gap-10 items-center max-w-6xl mx-auto">
        <div className="lg:col-span-6">
          <div className="aspect-video rounded-2xl overflow-hidden border-2 border-background bg-background/10">
            <iframe
              src={CUMBRE_FINAL_EMBED}
              title={`${CUMBRE_FINAL.title} · Podcast en la Cumbre`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="w-full h-full border-0"
            />
          </div>
          <p className="font-display font-black text-[10px] uppercase tracking-widest text-background/70 mt-3">
            Episodio final · {CUMBRE_FINAL.title}
          </p>
        </div>
        <div className="lg:col-span-6">
          <img src={logoCumbre} alt="Podcast en la Cumbre" loading="lazy" decoding="async" className="w-32 sm:w-40 h-auto brightness-0 invert -rotate-2 mb-5" />
          <p className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary text-primary-foreground border-2 border-background font-display font-black text-[10px] uppercase tracking-widest">
            <Mountain className="w-3.5 h-3.5" aria-hidden="true" /> Trilogía completa · Naiguatá · Roraima · Bolívar
          </p>
          <h2 id="cumbre-title" className="font-display font-black tracking-[-0.04em] leading-[0.92] text-4xl sm:text-6xl md:text-7xl mt-5">
            lo <span className="text-gradient italic inline-block pr-[0.12em]">logramos</span>
          </h2>
          <p className="font-body text-base sm:text-lg text-background/85 leading-relaxed mt-6 max-w-2xl">
            Cerramos Podcast en la Cumbre en la montaña más alta de Venezuela. El 21 de noviembre de 2026 grabamos la bienvenida en la cima del Pico Bolívar y la conversación en el Campamento Albornoz. El episodio final ya está publicado.
          </p>
          <p className="font-body text-sm sm:text-base text-background/70 leading-relaxed mt-3 max-w-2xl">
            Gracias a quienes subieron con nosotros y a quienes vieron los tres episodios.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={CUMBRE_FINAL_CTA} target="_blank" rel="noopener noreferrer" className={`${pill} bg-primary text-primary-foreground hover:bg-background hover:text-foreground`}>
              <Play className="w-3.5 h-3.5" aria-hidden="true" /> Ver el episodio final
            </a>
            <a href={CUMBRE_FINAL_FROM_START} target="_blank" rel="noopener noreferrer" className={`${pill} hover:bg-background hover:text-foreground`}>
              Verlo desde el inicio
            </a>
          </div>
          <ul className="mt-4 flex flex-wrap gap-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link to={l.href} className={`${pill} hover:bg-background hover:text-foreground`}>
                  {l.label}
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </section>
);

export default CumbreHomeSection;
