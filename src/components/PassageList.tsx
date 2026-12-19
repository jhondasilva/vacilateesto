import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { episodePath } from "@/lib/episodes";
import { TRANSCRIPT_INDEX } from "@/lib/transcripts";
import { passageDate, passageTime, passageYoutubeUrl, type Passage } from "@/data/topics";

const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const EPISODES = new Map(TRANSCRIPT_INDEX.map((e) => [e.id, e]));

/** Preguntas con respuesta breve y evidencia: episodio, fecha y minuto en YouTube. */
const PassageList = ({ passages, headingLevel = "h3" }: { passages: Passage[]; headingLevel?: "h2" | "h3" }) => {
  const Heading = headingLevel;
  return (
    <div className="grid gap-5" data-testid="pasajes">
      {passages.map((p) => {
        const episode = EPISODES.get(p.videoId);
        if (!episode) return null;
        return (
          <article key={p.id} className="rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
            <Heading className="font-display font-black text-xl sm:text-2xl leading-snug tracking-[-0.02em]">{p.question}</Heading>
            <p className="font-body text-base text-foreground/90 leading-relaxed mt-3">{p.answer}</p>
            <p className="font-body text-sm text-muted-foreground mt-4">
              Evidencia: <Link to={episodePath(p.videoId)} className={`text-foreground ${link}`}>{episode.title}</Link>, publicado el{" "}
              {passageDate(episode.date)}.
            </p>
            <a href={passageYoutubeUrl(p)} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-semibold text-sm mt-3 ${link}`}>
              <ExternalLink className="w-4 h-4" aria-hidden="true" /> Ver en YouTube desde el minuto {passageTime(p.start)}
              <span className="sr-only"> (pestaña nueva)</span>
            </a>
          </article>
        );
      })}
    </div>
  );
};

export default PassageList;
