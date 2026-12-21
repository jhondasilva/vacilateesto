import { useEffect, useState } from "react";
import { Copy, Loader2, ScanSearch } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { geoMonthLabel } from "@/lib/geoMonitor";
import { analyzeGeoV2, cellCitationsV2, GEO_PLATFORM_LABELS, parseCitations, type GeoPlatform, type GeoV2Cell, type GeoV2Question } from "@/lib/geoMonitorV2";

type Props = { cell: GeoV2Cell; question: GeoV2Question | undefined; onClose: () => void; onChanged: () => void };

/** Carga o revisión manual de una celda del Monitor GEO v2. Las tres señales se detectan solas y se pueden corregir. */
const GeoV2CellDialog = ({ cell, question, onClose, onChanged }: Props) => {
  const answered = cell.status === "answered";
  const [text, setText] = useState(cell.response_text ?? "");
  const [citationsRaw, setCitationsRaw] = useState(cellCitationsV2(cell).map((c) => c.url).join("\n"));
  const [model, setModel] = useState(cell.model ?? "");
  const [valid, setValid] = useState(cell.is_valid);
  const [recommended, setRecommended] = useState(cell.brand_recommended ?? false);
  const [mentioned, setMentioned] = useState(cell.brand_mentioned ?? false);
  const [cited, setCited] = useState(cell.domain_cited ?? false);
  const [notes, setNotes] = useState(cell.analysis_notes ?? "");
  const [manual, setManual] = useState(answered);
  const [saving, setSaving] = useState(false);

  const detect = (value: string, rawCitations: string) => {
    const a = analyzeGeoV2(value, parseCitations(rawCitations));
    setRecommended(a.brandRecommended);
    setMentioned(a.brandMentioned);
    setCited(a.domainCited);
  };
  useEffect(() => {
    if (!manual) detect(text, citationsRaw);
  }, [text, citationsRaw, manual]);
  const touch = (setter: (v: boolean) => void) => (v: boolean) => { setManual(true); setter(v); };

  const save = async () => {
    const trimmed = text.trim();
    if (trimmed.length < 20) return toast.error("Pega la respuesta completa antes de guardar.");
    const titles = new Map(cellCitationsV2(cell).map((c) => [c.url, c.title]));
    const citations = parseCitations(citationsRaw).map((c) => (titles.get(c.url) ? { ...c, title: titles.get(c.url) } : c));
    const auto = analyzeGeoV2(trimmed, citations);
    const textChanged = trimmed !== (cell.response_text ?? "");
    setSaving(true);
    const { data, error } = await supabase.from("geo_v2_cells").update({
      status: "answered",
      source: textChanged || !cell.source ? "interfaz" : cell.source,
      model: model.trim() || null,
      response_text: trimmed,
      citations,
      collected_at: textChanged || !cell.collected_at ? new Date().toISOString() : cell.collected_at,
      is_valid: valid,
      brand_recommended: recommended,
      brand_mentioned: mentioned,
      domain_cited: cited,
      analysis_edited: recommended !== auto.brandRecommended || mentioned !== auto.brandMentioned || cited !== auto.domainCited,
      analysis_notes: notes.trim() || null,
      error_message: null,
    }).eq("id", cell.id).select("id");
    setSaving(false);
    if (error || !data?.length) return toast.error("No se pudo guardar la celda.");
    toast.success("Celda guardada.");
    onChanged();
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-left">Pregunta {cell.question_id} · {GEO_PLATFORM_LABELS[cell.platform as GeoPlatform]} · {geoMonthLabel(cell.period)}</DialogTitle>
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
            <Badge variant="outline">Origen: {cell.source === "api" ? "API oficial" : cell.source === "interfaz" ? "Interfaz" : "sin respuesta"}</Badge>
            {cell.imported && <Badge variant="outline">Importada</Badge>}
            {answered && <Badge variant="outline">Análisis {cell.analysis_edited ? "editado a mano" : "automático"}</Badge>}
          </div>
          {cell.status === "error" && cell.error_message && (
            <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive break-words">Último error de la API: {cell.error_message}</p>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="g2-response">Respuesta</Label>
            <Textarea id="g2-response" value={text} onChange={(e) => setText(e.target.value)} rows={10} placeholder="Pega aquí la respuesta completa, tal como la entregó la plataforma." />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="g2-citations">Fuentes citadas (una URL por línea)</Label>
              <Textarea id="g2-citations" value={citationsRaw} onChange={(e) => setCitationsRaw(e.target.value)} rows={4} placeholder="https://…" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="g2-model">Modelo o versión (opcional)</Label>
              <Input id="g2-model" value={model} onChange={(e) => setModel(e.target.value)} />
            </div>
          </div>
          <fieldset className="rounded-lg border border-border p-4 space-y-4">
            <legend className="px-1 text-sm font-semibold">Señales</legend>
            <Button type="button" variant="outline" size="sm" disabled={!text.trim()}
              onClick={() => { setManual(false); detect(text, citationsRaw); toast.success("Detección automática aplicada. Revísala antes de guardar."); }}>
              <ScanSearch className="w-4 h-4 mr-1.5" /> Detectar automáticamente
            </Button>
            <div className="grid gap-3 sm:grid-cols-2">
              {([
                ["g2-valid", "Respuesta válida", valid, setValid],
                ["g2-rec", "Recomienda a Vacílate Esto", recommended, touch(setRecommended)],
                ["g2-men", "Menciona a Vacílate Esto", mentioned, touch(setMentioned)],
                ["g2-cit", "Cita el dominio como fuente", cited, touch(setCited)],
              ] as const).map(([id, label, value, onChange]) => (
                <div key={id} className="flex items-center justify-between gap-3">
                  <Label htmlFor={id}>{label}</Label>
                  <Switch id={id} checked={value} onCheckedChange={onChange} />
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="g2-notes">Notas del análisis</Label>
              <Textarea id="g2-notes" value={notes} rows={2} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </fieldset>
        </div>
        <DialogFooter className="gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="button" onClick={save} disabled={saving}>{saving && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />} Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default GeoV2CellDialog;
