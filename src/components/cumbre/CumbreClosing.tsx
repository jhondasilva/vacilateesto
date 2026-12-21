import { ArrowUpRight, Heart, ListVideo, Mountain, Play } from "lucide-react";
import {
  CUMBRE_ALLIES, CUMBRE_CLOSING, CUMBRE_EPISODES, CUMBRE_FINAL, CUMBRE_FINAL_CHAPTERS, CUMBRE_FINAL_CTA, CUMBRE_FINAL_EMBED,
  CUMBRE_FINAL_FROM_START, CUMBRE_INSTITUTION, CUMBRE_PLAYLIST, CUMBRE_THANKS, cumbreClock, cumbreDurationLabel, cumbreWatchUrl,
} from "@/data/cumbre";

const btn =
  "inline-flex items-center justify-center gap-2 px-5 py-3.5 border-2 rounded-2xl font-display font-black text-xs sm:text-sm uppercase tracking-widest transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";

/** Cierre de la trilogía: relato de Juan y Jhon, episodio final, capítulos y los otros dos episodios. */
export const CumbreFinale = () => (
  <section id="lo-logramos" className="scroll-mt-24 py-16 sm:py-24 bg-foreground text-background border-b-4 border-foreground" aria-labelledby="lo-logramos-title">
    <div className="container mx-auto px-4">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-5">
          <p className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary text-primary-foreground border-2 border-background font-display font-black text-[10px] uppercase tracking-widest">
            <Mountain className="w-3.5 h-3.5" aria-hidden="true" /> Trilogía completa · {CUMBRE_CLOSING.eyebrow}
          </p>
          <h1 id="lo-logramos-title" className="font-display font-black tracking-[-0.04em] leading-[0.9] text-5xl sm:text-6xl md:text-7xl mt-5">
            <span className="sr-only">Podcast en la Cumbre: </span>
            lo <span className="italic text-primary inline-block pr-[0.12em]">logramos</span>
          </h1>
          <div className="mt-6 space-y-4 font-body text-base sm:text-lg text-background/85 leading-relaxed">
            {CUMBRE_CLOSING.paragraphs.map((p) => <p key={p}>{p}</p>)}
            <p className="font-display font-black italic text-primary text-xl">{CUMBRE_CLOSING.signature}</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <p className="font-display font-black text-[10px] uppercase tracking-widest text-primary mb-3">
            Episodio final · estrenado el {CUMBRE_FINAL.premiere} · {cumbreDurationLabel(CUMBRE_FINAL.durationSeconds)}
          </p>
          <h2 className="font-display font-black text-2xl sm:text-3xl md:text-4xl tracking-[-0.03em] leading-tight mb-5">{CUMBRE_FINAL.title}</h2>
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
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <a href={CUMBRE_FINAL_CTA} target="_blank" rel="noopener noreferrer" className={`${btn} bg-primary text-primary-foreground border-background`}>
              <Play className="w-4 h-4" aria-hidden="true" /> Ver el episodio final
            </a>
            <a href={CUMBRE_FINAL_FROM_START} target="_blank" rel="noopener noreferrer" className={`${btn} border-background hover:bg-background hover:text-foreground`}>
              Verlo desde el inicio
            </a>
          </div>

          <h3 className="font-display font-black text-xs uppercase tracking-widest text-primary mt-10 mb-4">Capítulos del episodio</h3>
          <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-1">
            {CUMBRE_FINAL_CHAPTERS.map((c) => (
              <li key={c.start}>
                <a
                  href={cumbreWatchUrl(CUMBRE_FINAL.videoId, c.start)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex gap-3 py-2 border-b border-background/20 font-body text-sm leading-snug hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="font-display font-black tabular-nums text-primary shrink-0">{cumbreClock(c.start)}</span>
                  <span>{c.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-14">
        <h3 className="font-display font-black text-xs uppercase tracking-widest text-primary mb-4">Las otras dos cumbres</h3>
        <ul className="grid sm:grid-cols-3 gap-4">
          {CUMBRE_EPISODES.slice(0, 2).map((e) => (
            <li key={e.videoId}>
              <a
                href={cumbreWatchUrl(e.videoId)}
                target="_blank"
                rel="noopener noreferrer"
                className="group block h-full bg-background/5 border-2 border-background/30 rounded-2xl p-5 hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="font-display font-black text-[10px] uppercase tracking-widest text-primary">Episodio {e.number} · {e.altitude}</span>
                <span className="mt-2 flex items-start justify-between gap-3 font-display font-black text-lg tracking-[-0.02em] leading-tight">
                  {e.mountain} <ArrowUpRight className="w-4 h-4 shrink-0 mt-1" aria-hidden="true" />
                </span>
                <span className="block mt-2 font-body text-sm text-background/70 leading-relaxed">{e.summary}</span>
              </a>
            </li>
          ))}
          <li>
            <a
              href={CUMBRE_PLAYLIST}
              target="_blank"
              rel="noopener noreferrer"
              className="group block h-full bg-primary text-primary-foreground border-2 border-background rounded-2xl p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-background"
            >
              <span className="font-display font-black text-[10px] uppercase tracking-widest">Lista oficial en YouTube</span>
              <span className="mt-2 flex items-start justify-between gap-3 font-display font-black text-lg tracking-[-0.02em] leading-tight">
                Toda la serie <ListVideo className="w-4 h-4 shrink-0 mt-1" aria-hidden="true" />
              </span>
              <span className="block mt-2 font-body text-sm leading-relaxed opacity-90">Los tres episodios y el material de las expediciones.</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </section>
);

/** Agradecimiento al equipo, a los aliados del Pico Bolívar y a Inparques. */
export const CumbreThanks = () => (
  <section id="gracias" className="scroll-mt-24 py-16 sm:py-24 bg-background border-b-4 border-foreground" aria-labelledby="gracias-title">
    <div className="container mx-auto px-4">
      <div className="max-w-4xl mx-auto">
        <p className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary text-primary-foreground border-2 border-foreground font-display font-black text-[10px] uppercase tracking-widest">
          <Heart className="w-3.5 h-3.5" aria-hidden="true" /> Agradecimiento
        </p>
        <h2 id="gracias-title" className="font-display font-black tracking-[-0.04em] leading-[0.92] text-4xl sm:text-5xl md:text-6xl text-foreground mt-5">
          {CUMBRE_THANKS.title}
        </h2>
        <div className="mt-6 space-y-4 font-body text-base sm:text-lg text-foreground/80 leading-relaxed">
          <p>{CUMBRE_THANKS.intro}</p>
          <p>{CUMBRE_THANKS.team}</p>
          <p>{CUMBRE_THANKS.allies}</p>
        </div>
        <ul className="mt-6 flex flex-wrap gap-3" aria-label="Aliados del Pico Bolívar">
          {CUMBRE_ALLIES.map((a) => {
            const cls = "inline-flex items-center gap-1.5 px-4 py-2.5 bg-background border-2 border-foreground rounded-full font-display font-black text-xs sm:text-sm uppercase tracking-wider text-foreground";
            return (
              <li key={a.name}>
                {a.url ? (
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className={`${cls} hover:bg-foreground hover:text-background transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
                    {a.name} <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span className={cls}>{a.name}</span>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mt-8 bg-foreground text-background border-2 border-foreground rounded-2xl p-6 sm:p-8">
          <p className="font-display font-black text-[10px] uppercase tracking-widest text-primary mb-2">Institución</p>
          <p className="font-body text-base sm:text-lg leading-relaxed">{CUMBRE_INSTITUTION.text}</p>
          <a href={CUMBRE_INSTITUTION.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 mt-4 font-display font-black text-xs uppercase tracking-widest underline underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            Sitio de {CUMBRE_INSTITUTION.name} <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
        <p className="mt-8 font-body text-base sm:text-lg text-foreground/80 leading-relaxed">{CUMBRE_THANKS.audience}</p>
      </div>
    </div>
  </section>
);
