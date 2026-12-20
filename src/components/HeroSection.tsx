import { Button } from "@/components/ui/button";
import { Play, Headphones, Sparkles, ArrowUpRight } from "lucide-react";
import studioSet from "@/assets/studio-set.jpg";
import { useLatestEpisode } from "@/hooks/useLatestEpisode";
import { Link } from "react-router-dom";
import { HOME_INTRO, VENEZOLANIDAD_PATH } from "@/data/venezolanidad";

const marqueeItems = [
  "VACÍLATE ESTO",
  "★",
  "ENTRETENIMIENTO Y CULTURA",
  "✦",
  "PODCAST · CUENTOS · DOCUMENTALES",
  "★",
  "DESDE VENEZUELA ",
  "✦",
];

const BOTTOM_MARQUEE = ["Historias de Venezuela y del mundo", "Marketing · cultura pop · historia", "Gastronomía · viajes · deportes", "Juan y Jhon desde 2020"];

const HeroSection = () => {
  const latest = useLatestEpisode().data;
  return (
    <section
      id="hero"
      className="relative min-h-[100svh] flex flex-col overflow-hidden bg-background"
      aria-labelledby="hero-title"
      itemScope
      itemType="https://schema.org/WebPageElement"
    >
      <meta itemProp="name" content="Vacílate Esto · Entretenimiento y cultura desde Venezuela" />
      <meta itemProp="description" content="Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela desde 2020. Juan y Jhon cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías." />
      <meta itemProp="url" content="https://www.vacilateesto.com/#hero" />
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute -top-32 -left-32 w-[36rem] h-[36rem] bg-primary/30 rounded-full blur-[140px] animate-float" />
        <div className="absolute -bottom-32 -right-32 w-[40rem] h-[40rem] bg-accent/30 rounded-full blur-[140px] animate-float-delayed" />
        <div
          className="absolute inset-0 opacity-[0.05] [background-image:radial-gradient(hsl(var(--foreground))_1px,transparent_1px)] [background-size:28px_28px]"
        />
      </div>

      {/* Top marquee */}
      <div className="relative z-10 border-y-2 border-foreground bg-foreground text-background overflow-hidden py-2.5">
        <div className="flex whitespace-nowrap animate-marquee">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, i) => (
            <span
              key={i}
              className="font-display font-black text-sm md:text-base tracking-[0.15em] uppercase mx-6 inline-flex items-center"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 container mx-auto px-4 relative z-10 pt-8 md:pt-14 pb-10 md:pb-12">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* LEFT — type-as-hero */}
          <div className="lg:col-span-7 relative">
            {/* Sticker: desde 2020 */}
            <div className="absolute -top-2 sm:-top-4 left-0 md:-left-6 z-20 bg-primary text-primary-foreground rounded-full px-3 py-1.5 sm:px-4 sm:py-2 shadow-[0_8px_24px_hsl(var(--primary)/0.4)] -rotate-6 hover:rotate-0 transition-transform duration-300 border-2 border-foreground">
              <span className="font-display font-black text-[10px] sm:text-xs uppercase tracking-widest">Desde 2020 · Caracas</span>
            </div>

            <h1 id="hero-title" className="font-display font-black tracking-[-0.04em] leading-[0.92] mt-14 sm:mt-16 md:mt-20 pb-2">
              <span className="block text-foreground text-[20vw] sm:text-[15vw] lg:text-[10rem] xl:text-[12rem]">
                vací
              </span>
              <span className="block text-[20vw] sm:text-[15vw] lg:text-[10rem] xl:text-[12rem] -mt-2 pr-[0.15em]">
                <span className="text-gradient italic inline-block pr-[0.08em]">late</span>
                <span className="text-foreground">.</span>
              </span>
              <span className="block text-foreground text-[20vw] sm:text-[15vw] lg:text-[10rem] xl:text-[12rem] -mt-2">
                esto
              </span>
            </h1>

            {/* Subtitle + CTAs */}
            <div className="mt-6 sm:mt-8 max-w-xl">
              <div className="mb-6 border-l-4 border-primary pl-4" data-testid="intro-cuento">
                <p className="font-display font-black text-lg sm:text-xl md:text-2xl tracking-[-0.02em] leading-snug text-foreground">
                  {HOME_INTRO.question}
                </p>
                <p className="font-body text-sm sm:text-base md:text-lg text-foreground/85 leading-relaxed mt-3">
                  {HOME_INTRO.body}
                </p>
                <Link
                  to={VENEZOLANIDAD_PATH}
                  className="group inline-flex items-center gap-1 mt-3 font-body font-bold text-sm sm:text-base text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  {HOME_INTRO.linkLabel}
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
                </Link>
              </div>
              <p className="font-body text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed mb-6">
                Una <span className="font-bold text-foreground">marca de entretenimiento y cultura hecha en Venezuela</span> desde 2020, sobre Venezuela y el mundo: marketing, cultura pop, historia, gastronomía, viajes y deportes. El podcast es uno de nuestros formatos, junto a cuentos, documentales, deportes y experiencias.
              </p>

              {latest && (
                <Link
                  to={`/episodios/${latest.video_id}`}
                  data-testid="ultimo-episodio"
                  className="group mb-6 flex items-center gap-3 sm:gap-4 rounded-2xl border-2 border-foreground bg-background p-2.5 sm:p-3 shadow-[4px_4px_0_hsl(var(--accent))] hover:shadow-[6px_6px_0_hsl(var(--primary))] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <img
                    src={latest.thumbnail_url || `https://i.ytimg.com/vi/${latest.video_id}/hqdefault.jpg`}
                    alt=""
                    width={160}
                    height={90}
                    loading="eager"
                    decoding="async"
                    className="w-28 sm:w-36 aspect-video object-cover rounded-xl border-2 border-foreground shrink-0"
                  />
                  <span className="min-w-0">
                    <span className="block font-display font-black text-[10px] uppercase tracking-widest text-primary">Último episodio</span>
                    <span className="block font-display font-black text-sm sm:text-base leading-snug tracking-tight line-clamp-2 group-hover:text-primary transition-colors">{latest.title}</span>
                  </span>
                  <ArrowUpRight className="w-5 h-5 shrink-0 ml-auto" aria-hidden="true" />
                </Link>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <Button asChild size="xl" className="group rounded-full bg-foreground text-background hover:bg-primary hover:text-primary-foreground border-2 border-foreground shadow-[4px_4px_0_hsl(var(--primary))] sm:shadow-[6px_6px_0_hsl(var(--primary))] hover:shadow-[8px_8px_0_hsl(var(--accent))] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all">
                  <a
                    href="https://www.youtube.com/@Vacilateestopodcast"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Ver en YouTube"
                  >
                    <Play className="w-5 h-5" fill="currentColor" aria-hidden="true" />
                    Ver en YouTube
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                </Button>
                <Button asChild size="xl" variant="outline" className="group rounded-full border-2 border-foreground bg-background hover:bg-accent hover:text-accent-foreground hover:border-foreground">
                  <a
                    href="https://open.spotify.com/show/2b2AeZVRxEFkNy1KKYkQG1"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Headphones className="w-5 h-5" aria-hidden="true" />
                    Spotify
                  </a>
                </Button>
              </div>

              {/* Sub-projects chips */}
              <div className="flex flex-wrap items-center gap-2 mt-6">
                <span className="text-xs uppercase tracking-widest font-bold text-muted-foreground mr-1">Proyectos:</span>
                {[
                  { label: "En la Cumbre", href: "/podcast-en-la-cumbre" },
                  { label: "Eterno", href: "/podcast-eterno" },
                  { label: "Pelotica de Goma", href: "https://www.peloticadegoma.com" },
                ].map((p) => (
                  <a
                    key={p.label}
                    href={p.href}
                    target={p.href.startsWith("http") ? "_blank" : undefined}
                    rel={p.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="group inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-muted hover:bg-foreground hover:text-background border border-border text-xs font-semibold transition-colors"
                  >
                    {p.label}
                    <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT — set photo with stickers */}
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/5] max-w-[300px] sm:max-w-[380px] md:max-w-[440px] mx-auto">
              {/* Spinning sticker badge */}
              <div className="absolute -top-4 -left-4 sm:-top-6 sm:-left-6 z-30 w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 animate-spin-slow">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <defs>
                    <path
                      id="circlePath"
                      d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                    />
                  </defs>
                  <text className="fill-foreground font-display font-black" style={{ fontSize: "11px", letterSpacing: "2px" }}>
                    <textPath href="#circlePath">
                      ★ ENTRETENIMIENTO · Y CULTURA · DESDE 2020 · VENEZUELA ·
                    </textPath>
                  </text>
                </svg>
                <Sparkles className="absolute inset-0 m-auto w-6 h-6 sm:w-8 sm:h-8 text-primary" aria-hidden="true" />
              </div>

              {/* Polaroid-ish frame */}
              <div className="relative w-full h-full bg-background rounded-3xl border-2 border-foreground shadow-[6px_6px_0_hsl(var(--primary))] sm:shadow-[10px_10px_0_hsl(var(--primary))] lg:shadow-[12px_12px_0_hsl(var(--primary))] hover:shadow-[16px_16px_0_hsl(var(--accent))] hover:-translate-x-1 hover:-translate-y-1 transition-all duration-300 rotate-2 hover:rotate-0 overflow-hidden">
                <img
                  src={studioSet}
                  alt="Estudio de Vacílate Esto con luces neón rosa y cyan"
                  width={880}
                  height={1100}
                  className="w-full h-full object-cover"
                />
                {/* Bottom tag */}
                <div className="absolute bottom-3 left-3 right-3 bg-background/90 backdrop-blur-md rounded-xl px-3 py-2 border border-border flex items-center justify-between">
                  <span className="font-display font-black text-xs uppercase tracking-wider">El Estudio</span>
                  <span className="text-xs text-muted-foreground">Caracas · VE</span>
                </div>
              </div>

              {/* Floating squiggle */}
              <svg
                className="hidden sm:block absolute -top-8 right-8 z-20 w-20 h-20 text-accent animate-wiggle"
                viewBox="0 0 100 100"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M10,50 Q30,10 50,50 T90,50" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom marquee — counter direction */}
      <div className="relative z-10 border-y-2 border-foreground bg-primary text-primary-foreground overflow-hidden py-2">
        <div className="flex whitespace-nowrap animate-marquee-fast" style={{ animationDirection: "reverse" }}>
          {Array.from({ length: 6 }).map((_, idx) => (
            <span key={idx} className="inline-flex items-center mx-6">
              {BOTTOM_MARQUEE.map((text) => (
                <span key={text} className="inline-flex items-center">
                  <span className="font-display font-black text-sm md:text-base tracking-[0.15em] uppercase">{text}</span>
                  <span className="mx-6 text-background/70">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
