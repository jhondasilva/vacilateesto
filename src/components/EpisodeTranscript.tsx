import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { foldText, formatTimestamp, youtubeAt, type TranscriptSegment } from "@/lib/transcripts";

type Props = {
  videoId: string;
  state: "none" | "loading" | "error" | "ok";
  segments: TranscriptSegment[];
};

/** Transcripción completa en el DOM: la búsqueda solo oculta bloques, nunca los quita. */
const EpisodeTranscript = ({ videoId, state, segments }: Props) => {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const folded = useMemo(() => segments.map(([, text]) => foldText(text)), [segments]);
  const needle = foldText(q.trim());
  const visible = useMemo(() => folded.map((t) => !needle || t.includes(needle)), [folded, needle]);
  const shown = visible.filter(Boolean).length;

  const setQuery = (value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set("q", value); else next.delete("q");
      return next;
    }, { replace: true });

  return (
    <section aria-labelledby="transcripcion" className="mt-12 border-t-4 border-foreground pt-10 scroll-mt-24" id="transcripcion-episodio">
      <h2 id="transcripcion" className="font-display text-2xl font-black tracking-[-0.03em] text-foreground sm:text-3xl">
        Transcripción del episodio
      </h2>

      {state === "none" && (
        <p className="mt-4 font-body text-foreground/85" data-testid="sin-transcripcion">
          Este episodio todavía no tiene una transcripción publicada. El video completo está disponible arriba y en YouTube.
        </p>
      )}
      {state === "loading" && (
        <p role="status" className="mt-4 font-body text-muted-foreground">Cargando transcripción…</p>
      )}
      {state === "error" && (
        <p role="alert" className="mt-4 font-body text-foreground/85">
          No pudimos cargar la transcripción en este momento. Recarga la página para intentarlo de nuevo.
        </p>
      )}

      {state === "ok" && (
        <>
          <p role="note" className="mt-4 rounded-2xl border-2 border-foreground bg-muted/40 p-4 font-body text-sm leading-relaxed text-foreground/85" data-testid="aviso-transcripcion">
            <strong className="font-display font-black">Transcripción automática.</strong> Este texto lo generó un programa a partir del
            audio y no fue revisado palabra por palabra: puede tener errores en nombres, cifras y expresiones. No identifica quién
            habla en cada momento y los tiempos son aproximados. Antes de citar, confirma la frase en el video con el enlace de
            cada bloque.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-md">
              <label htmlFor="buscar-transcripcion" className="mb-2 block font-display text-xs font-black uppercase tracking-wider">
                Buscar en esta transcripción
              </label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  id="buscar-transcripcion"
                  type="search"
                  value={q}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Palabra o frase"
                  className="w-full rounded-full border-2 border-foreground bg-background py-3 pl-11 pr-4 font-body text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
            </div>
            <p role="status" aria-live="polite" className="font-display text-sm font-black" data-testid="contador-transcripcion">
              {needle ? `${shown} de ${segments.length} bloques coinciden` : `${segments.length} bloques con marca de tiempo`}
            </p>
          </div>

          <ol className="mt-6 divide-y-2 divide-foreground/10" data-testid="transcripcion-bloques">
            {segments.map(([start, text], i) => (
              <li key={`${start}-${i}`} hidden={!visible[i]} className="grid gap-2 py-4 sm:grid-cols-[5.5rem_1fr] sm:gap-4">
                <a
                  href={youtubeAt(videoId, start)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start font-display text-sm font-black tabular-nums text-primary underline decoration-2 underline-offset-4 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  {formatTimestamp(start)}
                  <span className="sr-only"> — ver este momento en YouTube (pestaña nueva)</span>
                </a>
                <p className="break-words font-body text-base leading-relaxed text-foreground/90">{text}</p>
              </li>
            ))}
          </ol>
          {needle && shown === 0 && (
            <p className="mt-4 font-body text-foreground/85">Ningún bloque contiene «{q.trim()}». Prueba con otra palabra.</p>
          )}
        </>
      )}
    </section>
  );
};

export default EpisodeTranscript;
