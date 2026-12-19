import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Copy, Loader2, RefreshCcw, ScanSearch } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { EDITION_02_ROWS } from "@/data/observatorioEdicion02";
import {
  analyzeGeoResponse, cellCitations, cellCompetitors, competitorKey, GEO_PLATFORM_LABELS, GEO_SOURCE_LABELS, GEO_STATUS_LABELS,
  geoMonthLabel, parseCitations, type GeoCell, type GeoPlatform, type GeoQuestion,
} from "@/lib/geoMonitor";

const KNOWN_PODCASTS = EDITION_02_ROWS.map((row) => row.program);
const fmt = (iso: string) => new Date(iso).toLocaleString("es-VE", { dateStyle: "short", timeStyle: "short", timeZone: "America/Caracas" });

type Props = {
  cell: GeoCell;
  question: GeoQuestion | undefined;
  canCollect: boolean;
  onClose: () => void;
  onChanged: () => void;
};

const GeoCellDialog = ({ cell, question, canCollect, onClose, onChanged }: Props) => {
  const answered = cell.status === "answered";
  const [text, setText] = useState(cell.response_text ?? "");
  const [citationsRaw, setCitationsRaw] = useState(cellCitations(cell).map((c) => c.url).join("\n"));
  const [model, setModel] = useState(cell.model ?? "");
  const [valid, setValid] = useState(cell.is_valid);
  const [mentioned, setMentioned] = useState(cell.brand_mentioned ?? false);
  const [hasOrder, setHasOrder] = useState(cell.has_order ?? false);
  const [position, setPosition] = useState(cell.brand_position ? String(cell.brand_position) : "");
  const [competitorsRaw, setCompetitorsRaw] = useState(cellCompetitors(cell).join("\n"));
  const [notes, setNotes] = useState(cell.analysis_notes ?? "");
  // Mientras nadie corrija el análisis a mano, se recalcula con cada cambio del texto.
  const [manual, setManual] = useState(answered);
  const [saving, setSaving] = useState(false);
  const [collecting, setCollecting] = useState(false);

  const applyDetection = (value: string) => {
    const a = analyzeGeoResponse(value, KNOWN_PODCASTS);
    setMentioned(a.brandMentioned);
    setHasOrder(a.hasOrder);
    setPosition(a.brandPosition ? String(a.brandPosition) : "");
    setCompetitorsRaw(a.competitors.join("\n"));
  };
  useEffect(() => {
    if (!manual) applyDetection(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, manual]);

  const events = useQuery({
    queryKey: ["geo-events", cell.id, cell.updated_at],
    queryFn: async () => {
      const { data, error } = await supabase.from("geo_cell_events").select("id, created_at, origin, actor_email, changes")
        .eq("cell_id", cell.id).order("created_at", { ascending: false }).limit(20);
      if (error) throw error;
      return data;
    },
  });

  const detect = () => {
    setManual(false);
    applyDetection(text);
    if (!citationsRaw.trim()) setCitationsRaw(parseCitations(text).map((c) => c.url).join("\n"));
    toast.success("Detección automática aplicada. Revísala antes de guardar.");
  };

  const save = async () => {
    const trimmed = text.trim();
    if (!trimmed) return toast.error("Pega la respuesta antes de guardar.");
    const pos = mentioned && hasOrder && position.trim() ? Number(position) : null;
    if (pos !== null && (!Number.isInteger(pos) || pos < 1 || pos > 99)) return toast.error("La posición debe ser un número entero desde 1.");
    const seen = new Set<string>();
    const competitors = competitorsRaw.split("\n").map((c) => c.trim()).filter((c) => {
      const key = competitorKey(c);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const auto = analyzeGeoResponse(trimmed, KNOWN_PODCASTS);
    const edited = mentioned !== auto.brandMentioned || hasOrder !== auto.hasOrder || pos !== auto.brandPosition
      || JSON.stringify(competitors) !== JSON.stringify(auto.competitors);
    const textChanged = trimmed !== (cell.response_text ?? "");
    const titles = new Map(cellCitations(cell).map((c) => [c.url, c.title]));
    const citations = parseCitations(citationsRaw).map((c) => (titles.get(c.url) ? { ...c, title: titles.get(c.url) } : c));
    setSaving(true);
    const { data, error } = await supabase.from("geo_cells").update({
      status: "answered",
      source: textChanged || !cell.source ? "interfaz" : cell.source,
      model: model.trim() || null,
      response_text: trimmed,
      citations,
      collected_at: textChanged || !cell.collected_at ? new Date().toISOString() : cell.collected_at,
      is_valid: valid,
      brand_mentioned: mentioned,
      has_order: hasOrder,
      brand_position: pos,
      competitors,
      analysis_edited: edited,
      analysis_notes: notes.trim() || null,
      error_message: null,
    }).eq("id", cell.id).select("id");
    setSaving(false);
    if (error || !data?.length) return toast.error("No se pudo guardar la celda.");
    toast.success("Celda guardada.");
    onChanged();
    onClose();
  };

  const collect = async () => {
    if (!confirm(`Esto hace una llamada de pago a la API de ${GEO_PLATFORM_LABELS[cell.platform as GeoPlatform]}. ¿Continuar?`)) return;
    setCollecting(true);
    const { data, error } = await supabase.functions.invoke("geo-collect", { body: { action: "collect", cellId: cell.id } });
    setCollecting(false);
    if (error) return toast.error("No se pudo ejecutar la recolección.");
    if (data?.answered) toast.success("Respuesta recolectada por API.");
    else toast.error(data?.errors ? "La API devolvió un error; la celda sigue reintentable." : "La celda no se recolectó.");
    onChanged();
    onClose();
  };

  const touch = <T,>(setter: (v: T) => void) => (v: T) => { setManual(true); setter(v); };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-left">
            Pregunta {cell.question_id} · {GEO_PLATFORM_LABELS[cell.platform as GeoPlatform]} · {geoMonthLabel(cell.month)}
          </DialogTitle>
          <DialogDescription className="text-left">{question?.topic}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-sm font-medium">{question?.prompt}</p>
            <Button type="button" variant="outline" size="sm" className="mt-2"
              onClick={() => navigator.clipboard.writeText(question?.prompt ?? "").then(() => toast.success("Pregunta copiada."))}>
              <Copy className="w-3.5 h-3.5 mr-1.5" /> Copiar pregunta
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant="outline">{GEO_STATUS_LABELS[cell.status]}</Badge>
            <Badge variant="outline">Origen: {cell.source ? GEO_SOURCE_LABELS[cell.source] : "sin respuesta"}</Badge>
            {cell.collected_at && <Badge variant="outline">Recolectada: {fmt(cell.collected_at)}</Badge>}
            {answered && <Badge variant="outline">Análisis {cell.analysis_edited ? "editado a mano" : "automático"}</Badge>}
            {cell.attempts > 0 && <Badge variant="outline">Intentos por API: {cell.attempts}</Badge>}
          </div>

          {cell.status === "error" && cell.error_message && (
            <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive break-words">
              Último error de la API: {cell.error_message}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="cell-response">Respuesta</Label>
            <Textarea id="cell-response" value={text} onChange={(e) => setText(e.target.value)} rows={10}
              placeholder="Pega aquí la respuesta completa, tal como la entregó la plataforma." />
            <p className="text-xs text-muted-foreground">
              Si cambias el texto, la celda queda registrada como «Interfaz (pegada a mano)», aunque antes viniera de la API.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cell-citations">Citas (una URL por línea)</Label>
              <Textarea id="cell-citations" value={citationsRaw} onChange={(e) => setCitationsRaw(e.target.value)} rows={4}
                placeholder="https://…" />
              <p className="text-xs text-muted-foreground">Solo se guardan URL completas que empiecen por http o https.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cell-model">Modelo o versión (opcional)</Label>
              <Input id="cell-model" value={model} onChange={(e) => setModel(e.target.value)} placeholder="Como aparece en la plataforma" />
            </div>
          </div>

          <fieldset className="rounded-lg border border-border p-4 space-y-4">
            <legend className="px-1 text-sm font-semibold">Análisis</legend>
            <Button type="button" variant="outline" size="sm" onClick={detect} disabled={!text.trim()}>
              <ScanSearch className="w-4 h-4 mr-1.5" /> Detectar menciones automáticamente
            </Button>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="cell-valid">Respuesta válida</Label>
                <Switch id="cell-valid" checked={valid} onCheckedChange={setValid} />
              </div>
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="cell-mentioned">Menciona a Vacílate Esto</Label>
                <Switch id="cell-mentioned" checked={mentioned} onCheckedChange={touch(setMentioned)} />
              </div>
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="cell-order">La respuesta tiene orden</Label>
                <Switch id="cell-order" checked={hasOrder} onCheckedChange={touch(setHasOrder)} />
              </div>
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="cell-position">Posición de la marca</Label>
                <Input id="cell-position" className="w-20" inputMode="numeric" value={position} disabled={!mentioned || !hasOrder}
                  onChange={(e) => touch(setPosition)(e.target.value.replace(/\D/g, ""))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cell-competitors">Otros podcasts nombrados (uno por línea)</Label>
              <Textarea id="cell-competitors" value={competitorsRaw} rows={5} onChange={(e) => touch(setCompetitorsRaw)(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cell-notes">Notas del análisis</Label>
              <Textarea id="cell-notes" value={notes} rows={2} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </fieldset>

          <section aria-label="Historial de cambios">
            <h3 className="text-sm font-semibold mb-2">Historial</h3>
            {events.isLoading && <Loader2 className="w-4 h-4 animate-spin" aria-label="Cargando historial" />}
            {events.isError && <p className="text-sm text-destructive">No se pudo cargar el historial.</p>}
            {events.data?.length === 0 && <p className="text-sm text-muted-foreground">Sin cambios registrados.</p>}
            <ul className="space-y-1 text-xs text-muted-foreground">
              {events.data?.map((e) => (
                <li key={e.id}>
                  {fmt(e.created_at)} · {e.origin === "servidor" ? "Servidor" : e.actor_email ?? "Administrador"} · {e.changes.join(", ")}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <div>
            {canCollect && cell.source !== "interfaz" && (cell.status === "pending" || cell.status === "error") && (
              <Button type="button" variant="outline" onClick={collect} disabled={collecting || saving}>
                {collecting ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <RefreshCcw className="w-4 h-4 mr-1.5" />}
                {cell.status === "error" ? "Reintentar por API" : "Recolectar por API"}
              </Button>
            )}
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button type="button" onClick={save} disabled={saving || collecting}>
              {saving && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />} Guardar
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default GeoCellDialog;
