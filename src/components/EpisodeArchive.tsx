import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { episodePath } from "@/lib/episodes";
import { archiveTopicBySlug, clock, passageAnchor, questionAnchor, youtubeAtSecond, type EpisodeArchive as Data } from "@/data/archive";
import { topicPath } from "@/data/topics";

const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";

const Watch = ({ videoId, t }: { videoId: string; t: number }) => (
  <a href={youtubeAtSecond(videoId, t)} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-semibold text-sm ${link}`}>
    <ExternalLink className="w-4 h-4" aria-hidden="true" /> Ver en YouTube desde el minuto {clock(t)}
    <span className="sr-only"> (pestaña nueva)</span>
  </a>
);

/** Índice de pasajes, preguntas que aparecen en la conversación y episodios relacionados. */
const EpisodeArchive = ({ videoId, data }: { videoId: string; data: Data }) => {
  if (!data.passages.length && !data.questions.length && !data.related.length) return null;
  return (
    <>
      {data.passages.length > 0 && (
        <section aria-labelledby="indice-pasajes" className="mt-12 border-t-4 border-foreground pt-10" data-testid="indice-pasajes">
          <h2 id="indice-pasajes" className="font-display text-2xl font-black tracking-[-0.03em] text-foreground sm:text-3xl">Pasajes del episodio</h2>
          <p className="mt-3 font-body text-sm text-muted-foreground">
            Extractos literales de la transcripción automática: pueden tener errores, no indican quién habla y sus tiempos son aproximados.
          </p>
          <ol className="mt-5 grid gap-1.5 font-body text-base sm:grid-cols-2" aria-label="Índice de pasajes">
            {data.passages.map((p) => (
              <li key={p.t}>
                <a href={`#${passageAnchor(p.t)}`} className={link}>{p.h}</a> <span className="text-muted-foreground tabular-nums">· {clock(p.t)}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8 grid gap-5">
            {data.passages.map((p) => {
              const topic = p.topic ? archiveTopicBySlug(p.topic) : undefined;
              return (
                <article key={p.t} id={passageAnchor(p.t)} className="scroll-mt-24 rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
                  <h3 className="font-display text-xl font-black leading-snug tracking-[-0.02em]">{p.h}</h3>
                  <p className="mt-3 font-body text-base leading-relaxed text-foreground/90">{p.x}</p>
                  <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <Watch videoId={videoId} t={p.t} />
                    {topic && <Link to={topicPath(topic.slug)} className={`text-sm font-semibold ${link}`}>Más sobre {topic.name}</Link>}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {data.questions.length > 0 && (
        <section aria-labelledby="preguntas-episodio" className="mt-12 border-t-4 border-foreground pt-10" data-testid="preguntas-episodio">
          <h2 id="preguntas-episodio" className="font-display text-2xl font-black tracking-[-0.03em] text-foreground sm:text-3xl">Preguntas que aparecen en la conversación</h2>
          <p className="mt-3 font-body text-sm text-muted-foreground">
            Preguntas tal como quedaron en la transcripción automática y lo que se dice justo después.
          </p>
          <div className="mt-6 grid gap-5">
            {data.questions.map((q) => (
              <article key={q.t + q.q} id={questionAnchor(q.t)} className="scroll-mt-24 rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
                <h3 className="font-display text-xl font-black leading-snug tracking-[-0.02em]">{q.q}</h3>
                <p className="mt-3 font-body text-base leading-relaxed text-foreground/90">{q.a}</p>
                <p className="mt-4"><Watch videoId={videoId} t={q.t} /></p>
              </article>
            ))}
          </div>
        </section>
      )}

      {data.related.length > 0 && (
        <section aria-labelledby="episodios-relacionados" className="mt-12 border-t-4 border-foreground pt-10" data-testid="episodios-relacionados">
          <h2 id="episodios-relacionados" className="font-display text-2xl font-black tracking-[-0.03em] text-foreground sm:text-3xl">Episodios relacionados</h2>
          <ul className="mt-5 space-y-2 font-body text-base">
            {data.related.map((r) => (
              <li key={r.id}><Link to={episodePath(r.id)} className={link}>{r.title}</Link></li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
};

export default EpisodeArchive;
