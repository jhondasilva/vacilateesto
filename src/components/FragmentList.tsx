import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import { fragmentClock, fragmentDate, fragmentUrl, type Fragment } from "@/data/biblioteca";

const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";

/** Fragmentos literales con título, tiempo y enlace que abre YouTube en ese segundo. */
const FragmentList = ({ fragments }: { fragments: Fragment[] }) => (
  <ol className="grid gap-5" data-testid="fragmentos">
    {fragments.map((f) => (
      <li key={`${f.id}-${f.t}`} className="rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
        <p className="font-body text-xs font-bold uppercase tracking-widest text-muted-foreground">
          {f.kind === "episodio" ? "Episodio" : "Short"} · {fragmentDate(f.date)} · minuto {fragmentClock(f.t)}
        </p>
        <h3 className="font-display font-black text-lg sm:text-xl tracking-[-0.02em] leading-snug mt-2">
          {f.kind === "episodio" ? <Link to={`/episodios/${f.id}`} className={link}>{f.title}</Link> : f.title}
        </h3>
        <blockquote className="font-body text-base text-foreground/90 leading-relaxed mt-3 border-l-4 border-primary pl-4">{f.x}</blockquote>
        <a href={fragmentUrl(f)} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-semibold mt-4 ${link}`}>
          <Play className="w-4 h-4" aria-hidden="true" /> Oír desde el minuto {fragmentClock(f.t)}
          <span className="sr-only"> de {f.title} (abre YouTube en otra pestaña)</span>
        </a>
      </li>
    ))}
  </ol>
);

export default FragmentList;
