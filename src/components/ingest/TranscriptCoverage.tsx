import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileUp, Loader2, RefreshCcw, Subtitles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  chunkBy, coveragePct, IMPORT_BATCH_FILES, IMPORT_MAX_FILE_BYTES, RESULT_LABELS, videoIdFromFileName,
  type CoverageRow, type ImportResult, type PendingVideo,
} from "@/lib/ytCaptions";

type Status = { coverage: CoverageRow[]; pending: PendingVideo[] };
type Row = ImportResult & { file: string };

const KIND_LABEL: Record<string, string> = { podcast: "Episodios largos", short: "Shorts" };

async function call<T>(fn: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke(fn, { body });
  if (error) throw error;
  return data as T;
}

/** Cobertura de transcripciones por bloques reales, sincronización del catálogo e importador VTT/SRT. */
const TranscriptCoverage = ({ onChanged }: { onChanged: () => void }) => {
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState<"check" | "import" | null>(null);

  const status = useQuery({ queryKey: ["yt-cobertura"], queryFn: () => call<Status>("yt-captions", { action: "status", pendingLimit: 50 }) });

  const sync = useMutation({
    mutationFn: (mode: "incremental" | "reconcile") => call<Record<string, number | string>>("yt-ingest", { mode }),
    onSuccess: (d) => {
      toast.success(`Catálogo: ${d.listed} videos revisados, ${d.inserted} nuevos, ${d.updated} actualizados`);
      qc.invalidateQueries({ queryKey: ["yt-cobertura"] });
      onChanged();
    },
    onError: () => toast.error("No se pudo sincronizar. Si acabas de sincronizar, espera unos minutos."),
  });

  const probe = useMutation({
    mutationFn: (videoId: string) => call<{ access: string; detail?: string }>("yt-captions", { action: "probe", videoId }),
    onSuccess: (d) => d.access === "ok"
      ? toast.success("El servidor sí puede leer subtítulos de YouTube en este momento")
      : toast.message(`El servidor no puede leer subtítulos de YouTube (${d.detail ?? d.access}). Usa el importador o el worker local.`),
    onError: () => toast.error("No se pudo comprobar el acceso"),
  });

  const run = async (dryRun: boolean) => {
    setBusy(dryRun ? "check" : "import");
    const out: Row[] = [];
    try {
      const ready: { file: File; videoId: string }[] = [];
      for (const file of files) {
        const videoId = videoIdFromFileName(file.name);
        if (!videoId) out.push({ file: file.name, videoId: "", result: "sin_id" });
        else if (file.size > IMPORT_MAX_FILE_BYTES) out.push({ file: file.name, videoId, result: "muy_grande" });
        else ready.push({ file, videoId });
      }
      for (const batch of chunkBy(ready, IMPORT_BATCH_FILES)) {
        const payload = await Promise.all(batch.map(async ({ file, videoId }) => ({
          videoId, content: await file.text(), source: file.name.toLowerCase().endsWith(".srt") ? "srt" : "vtt",
        })));
        const res = await call<{ results: ImportResult[] }>("yt-captions", { action: "import", dryRun, files: payload });
        res.results.forEach((r, i) => out.push({ ...r, file: batch[i].file.name }));
      }
      setRows(out);
      if (!dryRun) {
        const done = out.filter((r) => r.result === "importado").length;
        toast.success(`${done} transcripción(es) importada(s)`);
        qc.invalidateQueries({ queryKey: ["yt-cobertura"] });
        onChanged();
      }
    } catch {
      setRows(out);
      toast.error("La carga se interrumpió. Los archivos ya importados no se repiten al reintentar.");
    } finally {
      setBusy(null);
    }
  };

  const readyCount = rows.filter((r) => r.result === "listo").length;
  const pending = status.data?.pending ?? [];

  return (
    <Card className="p-4 mb-6" data-testid="cobertura-transcripciones">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold flex items-center gap-2"><Subtitles className="h-5 w-5 text-primary" /> Cobertura de transcripciones</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Se cuenta por texto realmente guardado de videos disponibles del canal oficial. El catálogo se actualiza solo cada día y se revisa completo cada domingo.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => sync.mutate("incremental")} disabled={sync.isPending}>
            {sync.isPending ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <RefreshCcw className="h-4 w-4 mr-1.5" />} Buscar videos nuevos
          </Button>
          <Button variant="outline" size="sm" onClick={() => sync.mutate("reconcile")} disabled={sync.isPending}>Revisar catálogo completo</Button>
        </div>
      </div>

      {status.isLoading && <p role="status" className="mt-4 text-sm text-muted-foreground">Cargando cobertura…</p>}
      {status.isError && <p role="alert" className="mt-4 text-sm text-destructive">No se pudo cargar la cobertura.</p>}
      {status.data && (
        <div className="grid sm:grid-cols-2 gap-3 mt-4">
          {status.data.coverage.map((c) => {
            const pct = coveragePct(c);
            return (
              <div key={c.kind} className="rounded-lg border p-3" data-testid={`cobertura-${c.kind}`}>
                <div className="text-xs uppercase text-muted-foreground tracking-wide">{KIND_LABEL[c.kind] ?? c.kind}</div>
                <div className="text-2xl font-bold tabular-nums mt-1">{c.with_transcript} de {c.available}{pct !== null && <span className="text-base font-medium text-muted-foreground"> · {pct}%</span>}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {c.pending} sin transcripción · {c.total - c.available} no disponibles
                  {c.indexed_without_chunks > 0 && <> · {c.indexed_without_chunks} marcados como procesados sin texto</>}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 border-t pt-4">
        <h3 className="font-medium flex items-center gap-2"><FileUp className="h-4 w-4" /> Importar subtítulos (VTT o SRT)</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Usa los archivos de subtítulos descargados de YouTube. El nombre de cada archivo debe empezar con el id del video, por ejemplo <code>FYSpRYOxkZw.es.vtt</code>. Un video que ya tiene transcripción nunca se reemplaza.
        </p>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <input
            ref={input} type="file" multiple accept=".vtt,.srt,text/vtt" aria-label="Archivos de subtítulos"
            onChange={(e) => { setFiles(Array.from(e.target.files ?? [])); setRows([]); }}
            className="text-sm file:mr-3 file:rounded-md file:border file:bg-muted file:px-3 file:py-1.5 file:text-sm"
          />
          <Button variant="outline" size="sm" onClick={() => run(true)} disabled={!files.length || busy !== null}>
            {busy === "check" && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />} Revisar {files.length || ""} archivo(s)
          </Button>
          <Button size="sm" onClick={() => run(false)} disabled={!readyCount || busy !== null}>
            {busy === "import" && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />} Importar {readyCount || ""} listo(s)
          </Button>
        </div>
        {rows.length > 0 && (
          <ul className="mt-3 max-h-56 overflow-auto rounded-lg border divide-y text-sm" data-testid="resultado-importacion">
            {rows.map((r, i) => (
              <li key={`${r.file}-${i}`} className="flex flex-wrap justify-between gap-2 px-3 py-1.5">
                <span className="font-mono text-xs break-all">{r.file}</span>
                <span className={r.result === "listo" || r.result === "importado" ? "text-emerald-700" : "text-amber-700"}>
                  {RESULT_LABELS[r.result] ?? r.result}{r.chunks ? ` · ${r.chunks} bloques` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {pending.length > 0 && (
        <details className="mt-4 border-t pt-4">
          <summary className="cursor-pointer text-sm font-medium">Ver los {pending.length} pendientes más recientes</summary>
          <ul className="mt-2 max-h-56 overflow-auto text-xs text-muted-foreground space-y-1">
            {pending.map((p) => (
              <li key={p.video_id} className="truncate"><span className="font-mono text-foreground/70">{p.video_id}</span> · {KIND_LABEL[p.kind] ?? p.kind} · {p.title}</li>
            ))}
          </ul>
          <Button variant="ghost" size="sm" className="mt-2" onClick={() => probe.mutate(pending[0].video_id)} disabled={probe.isPending}>
            {probe.isPending && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />} Comprobar si el servidor puede leer subtítulos
          </Button>
        </details>
      )}
    </Card>
  );
};

export default TranscriptCoverage;
