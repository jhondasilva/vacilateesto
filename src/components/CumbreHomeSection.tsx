import { Link } from "react-router-dom";
import { ArrowUpRight, Mountain } from "lucide-react";
import StickerMarquee from "@/components/StickerMarquee";
import logoCumbre from "@/assets/logo-podcast-cumbre.avif";

const TICKER = ["PODCAST EN LA CUMBRE", "★", "PICO BOLÍVAR", "✦", "21 DE NOVIEMBRE DE 2026", "★", "NAIGUATÁ · RORAIMA · BOLÍVAR", "✦"];
const LINKS = [
  { label: "La crónica del Pico Bolívar", href: "/blog/podcast-en-la-cumbre-pico-bolivar-cronica" },
  { label: "Historias de Los Nevados", href: "/blog/los-nevados-merida-historias" },
  { label: "Todo Podcast en la Cumbre", href: "/podcast-en-la-cumbre" },
];

const CumbreHomeSection = () => (
  <section id="cumbre" className="relative overflow-hidden bg-foreground text-background pt-0 pb-20 md:pb-28" aria-labelledby="cumbre-title" itemScope itemType="https://schema.org/WebPageElement">
    <meta itemProp="name" content="Podcast en la Cumbre: Pico Bolívar" />
    <meta itemProp="description" content="Tercera expedición de Podcast en la Cumbre: el 21 de noviembre de 2026 la introducción se grabó en el Pico Bolívar y la conversación en el campamento Albornoz." />
    <meta itemProp="url" content="https://www.vacilateesto.com/#cumbre" />

    <StickerMarquee items={TICKER} variant="primary" className="mb-16 md:mb-20" />

    <div className="container mx-auto px-4">
      <div className="grid lg:grid-cols-12 gap-10 items-center max-w-6xl mx-auto">
        <div className="lg:col-span-4">
          <div className="max-w-[240px] sm:max-w-xs mx-auto rounded-3xl border-2 border-background bg-background p-6 -rotate-2 shadow-[8px_8px_0_hsl(var(--primary))]">
            <img src={logoCumbre} alt="Podcast en la Cumbre" loading="lazy" decoding="async" className="w-full h-auto" />
          </div>
        </div>
        <div className="lg:col-span-8">
          <p className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary text-primary-foreground border-2 border-background font-display font-black text-[10px] uppercase tracking-widest">
            <Mountain className="w-3.5 h-3.5" aria-hidden="true" /> Documental · Tercera expedición
          </p>
          <h2 id="cumbre-title" className="font-display font-black tracking-[-0.04em] leading-[0.92] text-4xl sm:text-6xl md:text-7xl mt-5">
            pico <span className="text-gradient italic">bolívar</span>
          </h2>
          <p className="font-body text-base sm:text-lg text-background/85 leading-relaxed mt-6 max-w-2xl">
            El 21 de noviembre de 2026, Podcast en la Cumbre llegó a la montaña más alta de Venezuela. La introducción se grabó en la cima del Pico Bolívar y la conversación en el campamento Albornoz, la base de la cumbre.
          </p>
          <p className="font-body text-sm sm:text-base text-background/70 leading-relaxed mt-3 max-w-2xl">
            Antes vinieron el Naiguatá y el Roraima. La ruta, los pueblos y la gente del camino están contados en el blog.
          </p>
          <ul className="mt-7 flex flex-wrap gap-3">
            {LINKS.map((l, i) => (
              <li key={l.href}>
                <Link
                  to={l.href}
                  className={`group inline-flex items-center gap-1.5 rounded-full border-2 border-background px-4 py-2.5 font-display font-black text-xs uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${i === 0 ? "bg-primary text-primary-foreground hover:bg-background hover:text-foreground" : "hover:bg-background hover:text-foreground"}`}
                >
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
