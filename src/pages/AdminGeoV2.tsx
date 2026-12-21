import { useMemo, useRef, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Download, KeyRound, Loader2, Play, Radar, Shield, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useBrandAuth } from "@/hooks/useBrandAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import GeoV2CellDialog from "@/components/geo/GeoV2CellDialog";
import { formatPct, geoMonthLabel, geoPct } from "@/lib/geoMonitor";
import {
  GEO_PLATFORM_LABELS, GEO_PLATFORMS, GEO_V2_CELLS_PER_PERIOD, GEO_V2_INTENT_LABELS, GEO_V2_TOPICS, geoV2Csv, isValidV2, sourceShare,
  summarizeV2, validateGeoV2Import, type GeoPlatform, type GeoV2Cell, type GeoV2ImportResult, type GeoV2Totals,
} from "@/lib/geoMonitorV2";

const ALL = "todas";
const caracasMonth = () =>
  `${new Intl.DateTimeFormat("en-CA", { timeZone: "America/Caracas", year: "numeric", month: "2-digit" }).format(new Date())}-01`;
type CollectStatus = { period: string; keys: Record<GeoPlatform, boolean>; models: Record<GeoPlatform, string> };
const STATUS_LABELS: Record<string, string> = { pending: "Pendiente", collecting: "Recolectando", answered: "Respondida", error: "Error" };

const Kpi = ({ label, value, detail }: { label: string; value: string; detail: string }) => (
  <Card className="p-4 sm:p-5">
    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
    <p className="mt-1 text-2xl sm:text-3xl font-bold tabular-nums">{value}</p>
    <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
  </Card>
);
const FilterSelect = ({ id, label, value, onChange, options }: {
  id: string; label: string; value: string; onChange: (v: string) => void; options: [string, string][];
}) => (
  <div className="space-y-1">
    <Label htmlFor={id} className="text-xs">{label}</Label>
    <Select value={value || ALL} onValueChange={(v) => onChange(v === ALL ? "" : v)}>
      <SelectTrigger id={id} className="h-9"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>Todas</SelectItem>
        {options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
      </SelectContent>
    </Select>
  </div>
);
const download = (name: string, content: string) => {
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const yes = (v: boolean | null, valid: boolean) => (!valid ? "Sin dato" : v ? "Sí" : "No");

const AdminGeoV2 = () => {
  const { session, loading: authLoading, isAdmin } = useBrandAuth();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const [openCellId, setOpenCellId] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState<(GeoV2ImportResult & { file: string }) | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const enabled = Boolean(session) && isAdmin;
  const currentPeriod = caracasMonth();

  const questions = useQuery({
    queryKey: ["geo-v2-questions"], enabled,
    queryFn: async () => {
      const { data, error } = await supabase.from("geo_v2_questions").select("*").order("id");
      if (error) throw error;
      return data;
    },
  });
  const periods = useQuery({
    queryKey: ["geo-v2-periods"], enabled,
    queryFn: async () => {
      // Una pregunta y una plataforma bastan para listar los periodos abiertos.
      const { data, error } = await supabase.from("geo_v2_cells").select("period").eq("question_id", 1).eq("platform", "chatgpt").order("period", { ascending: false });
      if (error) throw error;
      return data.map((r) => r.period);
    },
  });
  const status = useQuery({
    queryKey: ["geo-v2-status"], enabled,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("geo-v2-collect", { body: { action: "status" } });
      if (error) throw error;
      return data as CollectStatus;
    },
  });
  const paramPeriod = params.get("periodo") ? `${params.get("periodo")}-01` : "";
  const list = periods.data ?? [];
  const period = list.includes(paramPeriod) ? paramPeriod : list.includes(currentPeriod) ? currentPeriod : list[0] ?? "";
  const cellsQuery = useQuery({
    queryKey: ["geo-v2-cells", period], enabled: enabled && Boolean(period),
    queryFn: async () => {
      // 200 celdas por periodo: cabe en una sola respuesta.
      const { data, error } = await supabase.from("geo_v2_cells").select("*").eq("period", period).order("question_id").order("platform").limit(GEO_V2_CELLS_PER_PERIOD);
      if (error) throw error;
      return data as GeoV2Cell[];
    },
  });

  const cells = useMemo(() => cellsQuery.data ?? [], [cellsQuery.data]);
  const questionById = useMemo(() => new Map((questions.data ?? []).map((q) => [q.id, q])), [questions.data]);
  const f = {
    platform: params.get("plataforma") ?? "", topic: params.get("tema") ?? "", status: params.get("estado") ?? "",
    signal: params.get("senal") ?? "", text: params.get("q") ?? "",
  };
  const setParam = (key: string, value: string) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    if (value) next.set(key, value); else next.delete(key);
    return next;
  }, { replace: true });

  const totals = useMemo(() => summarizeV2(cells), [cells]);
  const byPlatform = useMemo(() => GEO_PLATFORMS.map((p) => [GEO_PLATFORM_LABELS[p], summarizeV2(cells.filter((c) => c.platform === p))] as const), [cells]);
  const byTopic = useMemo(() => GEO_V2_TOPICS.map((t) => [t as string, summarizeV2(cells.filter((c) => questionById.get(c.question_id)?.topic === t))] as const), [cells, questionById]);
  const sources = useMemo(() => sourceShare(cells), [cells]);
  const filtered = useMemo(() => cells.filter((c) => {
    const q = questionById.get(c.question_id);
    if (f.platform && c.platform !== f.platform) return false;
    if (f.topic && q?.topic !== f.topic) return false;
    if (f.status && c.status !== f.status) return false;
    if (f.signal) {
      if (!isValidV2(c)) return false;
      const any = c.brand_recommended || c.brand_mentioned || c.domain_cited;
      if (f.signal === "recomienda" && !c.brand_recommended) return false;
      if (f.signal === "menciona" && !c.brand_mentioned) return false;
      if (f.signal === "cita" && !c.domain_cited) return false;
      if (f.signal === "ninguna" && any) return false;
    }
    if (f.text.trim()) {
      const needle = f.text.trim().toLocaleLowerCase("es");
      if (!`${q?.prompt ?? ""} ${c.response_text ?? ""}`.toLocaleLowerCase("es").includes(needle)) return false;
    }
    return true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [cells, questionById, params]);
  const openCell = cells.find((c) => c.id === openCellId) ?? null;

  if (authLoading) return <div className="p-8"><Loader2 className="w-6 h-6 animate-spin" aria-label="Verificando acceso" /></div>;
  if (!session) return <Navigate to="/dashboard/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["geo-v2-periods"] });
    void queryClient.invalidateQueries({ queryKey: ["geo-v2-cells"] });
  };
  const isCurrent = period === currentPeriod;
  const keys = status.data?.keys;
  const apiPending = (p: GeoPlatform) => cells.filter((c) => c.platform === p && !c.imported && c.source !== "interfaz" && (c.status === "pending" || c.status === "error")).length;

  const openPeriod = async () => {
    setBusy("open");
    const { error } = await supabase.rpc("geo_v2_admin_open_period");
    setBusy(null);
    if (error) return toast.error("No se pudo abrir el periodo.");
    toast.success("Periodo abierto con sus 200 celdas. No se hizo ninguna consulta.");
    refresh();
  };
  const collect = async (p: GeoPlatform) => {
    if (!confirm(`Esto hace hasta 15 llamadas de pago a la API de ${GEO_PLATFORM_LABELS[p]}. ¿Continuar?`)) return;
    setBusy(p);
    const { data, error } = await supabase.functions.invoke("geo-v2-collect", { body: { action: "collect", platform: p } });
    setBusy(null);
    if (error) return toast.error("No se pudo ejecutar la recolección.");
    toast[data.stopped ? "error" : "success"](`${GEO_PLATFORM_LABELS[p]}: ${data.answered} respondidas, ${data.errors} con error${data.stopped ? `. Se detuvo: ${data.stopped}` : ""}.`);
    refresh();
  };
  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 4_000_000) return toast.error("El archivo supera 4 MB.");
    setPreview({ ...validateGeoV2Import(await file.text(), period), file: file.name });
    if (fileInput.current) fileInput.current.value = "";
  };
  const confirmImport = async () => {
    if (!preview || preview.errors.length || !preview.rows.length) return;
    setBusy("import");
    const { data, error } = await supabase.rpc("geo_v2_admin_import", { p_period: period, p_rows: preview.rows });
    setBusy(null);
    if (error) return toast.error(`El servidor rechazó la importación: ${error.message}`);
    const r = data as { updated: number; kept: number };
    toast.success(`${r.updated} respuestas importadas. ${r.kept} celdas ya tenían respuesta y no se tocaron.`);
    setPreview(null);
    refresh();
  };
  const ratio = (n: number, d: number) => `${n} de ${d}`;
  const signal = (n: number, t: GeoV2Totals) => <>{formatPct(geoPct(n, t.valid))} <span className="text-muted-foreground">({n})</span></>;
  const breakdown = (title: string, rows: readonly (readonly [string, GeoV2Totals])[]) => (
    <Card className="overflow-x-auto">
      <Table className="min-w-[720px]">
        <TableHeader>
          <TableRow>
            <TableHead>{title}</TableHead><TableHead>Cobertura</TableHead><TableHead>Válidas</TableHead>
            <TableHead>Recomienda</TableHead><TableHead>Menciona</TableHead><TableHead>Cita el dominio</TableHead><TableHead>Cuota de presencia</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...rows, ["Total", totals] as const].map(([name, t]) => (
            <TableRow key={name} className={name === "Total" ? "font-semibold" : undefined}>
              <TableCell className="font-medium">{name}</TableCell>
              <TableCell className="tabular-nums">{ratio(t.answered, t.cells)}</TableCell>
              <TableCell className="tabular-nums">{t.valid}</TableCell>
              <TableCell className="tabular-nums">{signal(t.recommended, t)}</TableCell>
              <TableCell className="tabular-nums">{signal(t.mentioned, t)}</TableCell>
              <TableCell className="tabular-nums">{signal(t.cited, t)}</TableCell>
              <TableCell className="tabular-nums">{signal(t.present, t)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
  const loadError = questions.isError || periods.isError || cellsQuery.isError;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Monitor GEO v2 · Administración</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 max-w-6xl flex flex-wrap items-center gap-3 justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <Button asChild variant="ghost" size="sm">
              <Link to="/admin/geo"><ArrowLeft className="w-4 h-4 mr-1.5" /> Monitor anterior</Link>
            </Button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold flex items-center gap-2"><Radar className="w-5 h-5 text-primary" aria-hidden="true" /> Monitor GEO v2</h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1"><Shield className="w-3 h-3" aria-hidden="true" /> Privado · solo administradores</p>
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <div className="space-y-1">
              <Label htmlFor="geo2-period" className="text-xs">Periodo (hora de Caracas)</Label>
              <Select value={period} onValueChange={(v) => setParam("periodo", v.slice(0, 7))} disabled={!list.length}>
                <SelectTrigger id="geo2-period" className="h-9 w-48"><SelectValue placeholder="Sin periodos abiertos" /></SelectTrigger>
                <SelectContent>{list.map((m) => <SelectItem key={m} value={m}>{geoMonthLabel(m)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm" className="h-9" disabled={!filtered.length}
              onClick={() => download(`monitor-geo-v2-${period.slice(0, 7)}.csv`, geoV2Csv(filtered, questions.data ?? []))}>
              <Download className="w-4 h-4 mr-1.5" /> Exportar CSV
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-6xl space-y-6">
        {loadError && <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">No se pudieron cargar los datos del monitor.</p>}

        <p className="text-sm text-muted-foreground max-w-3xl">
          Versión independiente del monitor anterior: 50 preguntas neutrales en español, sin nombrar la marca, repetidas en ChatGPT, Gemini, Claude y
          Perplexity ({GEO_V2_CELLS_PER_PERIOD} celdas por periodo). Cada respuesta se lee con tres señales distintas: si <strong className="text-foreground">recomienda</strong> a
          Vacílate Esto, si la <strong className="text-foreground">menciona</strong> y si <strong className="text-foreground">cita el dominio</strong> como fuente.
          No tiene apertura ni recolección automática, y no modifica los datos del monitor anterior.
        </p>

        {periods.isSuccess && !list.includes(currentPeriod) && (
          <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">El periodo de {geoMonthLabel(currentPeriod)} todavía no está abierto en esta versión. Abrirlo solo crea las celdas vacías.</p>
            <Button size="sm" onClick={openPeriod} disabled={busy !== null}>
              {busy === "open" && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />} Abrir periodo actual
            </Button>
          </Card>
        )}

        <section aria-labelledby="geo2-questions" className="space-y-3">
          <h2 id="geo2-questions" className="text-base font-semibold">Preguntas por tema</h2>
          <Card className="p-4">
            <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-4 text-sm">
              {GEO_V2_TOPICS.map((t) => (
                <li key={t} className="flex justify-between gap-3"><span>{t}</span>
                  <span className="tabular-nums text-muted-foreground">{(questions.data ?? []).filter((q) => q.topic === t).length}</span></li>
              ))}
            </ul>
          </Card>
        </section>

        {period && (
          <>
            <section aria-labelledby="geo2-kpis" className="space-y-3">
              <h2 id="geo2-kpis" className="text-base font-semibold">Resultados de {geoMonthLabel(period)}</h2>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <Kpi label="Cobertura" value={formatPct(geoPct(totals.answered, totals.cells))} detail={`${ratio(totals.answered, totals.cells)} celdas respondidas`} />
                <Kpi label="Recomienda" value={formatPct(geoPct(totals.recommended, totals.valid))} detail={`${ratio(totals.recommended, totals.valid)} respuestas válidas`} />
                <Kpi label="Menciona" value={formatPct(geoPct(totals.mentioned, totals.valid))} detail={`${ratio(totals.mentioned, totals.valid)} respuestas válidas`} />
                <Kpi label="Cita el dominio" value={formatPct(geoPct(totals.cited, totals.valid))} detail={`${ratio(totals.cited, totals.valid)} respuestas válidas`} />
                <Kpi label="Cuota de fuentes" value={formatPct(geoPct(sources.own, sources.total))} detail={`${ratio(sources.own, sources.total)} URL citadas son del dominio`} />
              </div>
              <p className="text-xs text-muted-foreground max-w-3xl">
                Cobertura: celdas con respuesta guardada. Cuota de presencia: respuestas válidas con al menos una de las tres señales.
                Una celda sin respuesta no cuenta en ninguna cuota, y sin denominador se muestra «Sin datos».
              </p>
              {breakdown("Plataforma", byPlatform)}
              {breakdown("Tema", byTopic)}
            </section>

            <section aria-labelledby="geo2-load" className="space-y-3">
              <h2 id="geo2-load" className="text-base font-semibold">Cargar respuestas</h2>
              <Card className="p-4 space-y-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold">Importación manual desde CSV</h3>
                  <p className="text-sm text-muted-foreground max-w-3xl">
                    Exporta el CSV (sirve de plantilla), pega cada respuesta en la columna «respuesta» y las fuentes en «citas» separadas por «|», y súbelo.
                    Se valida antes de guardar, las filas sin respuesta se ignoran y nunca se reemplaza una celda que ya tiene respuesta.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <input ref={fileInput} id="geo2-file" type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} />
                    <Button asChild variant="outline" size="sm"><label htmlFor="geo2-file" className="cursor-pointer"><Upload className="w-4 h-4 mr-1.5" /> Elegir archivo CSV</label></Button>
                  </div>
                  {preview && (
                    <div className="rounded-lg border border-border p-3 space-y-2" aria-live="polite">
                      <p className="text-sm font-medium">{preview.file}: {preview.rows.length} respuestas válidas, {preview.skippedEmpty} filas sin respuesta, {preview.errors.length} errores.</p>
                      {preview.errors.length > 0 && (
                        <ul role="alert" className="text-sm text-destructive space-y-0.5 max-h-40 overflow-y-auto">
                          {preview.errors.map((e, i) => <li key={i}>Línea {e.line}: {e.message}</li>)}
                        </ul>
                      )}
                      {preview.rows.length > 0 && !preview.errors.length && (
                        <p className="text-xs text-muted-foreground">
                          Señales detectadas: {preview.rows.filter((r) => r.brand_recommended).length} recomiendan, {preview.rows.filter((r) => r.brand_mentioned).length} mencionan,
                          {" "}{preview.rows.filter((r) => r.domain_cited).length} citan el dominio. Puedes corregir cada celda después.
                        </p>
                      )}
                      <div className="flex gap-2">
                        <Button size="sm" onClick={confirmImport} disabled={busy !== null || preview.errors.length > 0 || !preview.rows.length}>
                          {busy === "import" && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />} Importar {preview.rows.length} respuestas
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setPreview(null)}>Descartar</Button>
                      </div>
                    </div>
                  )}
                </div>
                <div className="space-y-2 border-t border-border pt-4">
                  <h3 className="text-sm font-semibold">Recolección por API (opcional, a petición)</h3>
                  <p className="text-sm text-muted-foreground max-w-3xl">
                    Cada botón consulta una sola plataforma, hasta 15 celdas pendientes por pulsación, y se detiene ante un error de saldo, cuota, clave o modelo.
                    Nada se ejecuta solo.
                  </p>
                  {status.isLoading && <Loader2 className="w-4 h-4 animate-spin" aria-label="Comprobando claves" />}
                  {status.isError && <p className="text-sm text-destructive">No se pudo comprobar el estado de las claves.</p>}
                  {status.data && (
                    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                      {GEO_PLATFORMS.map((p) => (
                        <li key={p} className="rounded-lg border border-border p-3 text-sm space-y-1">
                          <p className="font-semibold">{GEO_PLATFORM_LABELS[p]}</p>
                          <p className={keys?.[p] ? "text-foreground" : "text-destructive"}>
                            <KeyRound className="inline w-3.5 h-3.5 mr-1" aria-hidden="true" />{keys?.[p] ? "Clave disponible" : "Sin clave: usa la importación"}
                          </p>
                          <p className="text-xs text-muted-foreground break-all">Modelo: {status.data.models[p]}</p>
                          <p className="text-xs text-muted-foreground">{apiPending(p)} celdas por recolectar</p>
                          <Button size="sm" variant="outline" onClick={() => void collect(p)} disabled={!keys?.[p] || !isCurrent || busy !== null || apiPending(p) === 0}
                            aria-label={`Recolectar ${GEO_PLATFORM_LABELS[p]} por API`}>
                            {busy === p ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Play className="w-4 h-4 mr-1.5" />} Recolectar
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Card>
            </section>

            <section aria-labelledby="geo2-sources" className="space-y-3">
              <h2 id="geo2-sources" className="text-base font-semibold">Fuentes</h2>
              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="p-4">
                  <h3 className="text-sm font-semibold mb-2">Páginas propias citadas ({sources.ownUrls.length})</h3>
                  {sources.ownUrls.length === 0 ? <p className="text-sm text-muted-foreground">Ninguna respuesta guardada cita el dominio todavía.</p> : (
                    <ul className="space-y-1 max-h-60 overflow-y-auto pr-1">
                      {sources.ownUrls.map((s) => (
                        <li key={s.url} className="flex justify-between gap-3 text-xs">
                          <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 break-all">{s.url}</a>
                          <span className="tabular-nums whitespace-nowrap text-muted-foreground">{s.responses}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
                <Card className="p-4">
                  <h3 className="text-sm font-semibold mb-2">Dominios más citados</h3>
                  {sources.domains.length === 0 ? <p className="text-sm text-muted-foreground">Sin URL guardadas.</p> : (
                    <ol className="space-y-1">
                      {sources.domains.map((d) => (
                        <li key={d.domain} className="flex justify-between gap-3 text-sm"><span className="break-all">{d.domain}</span>
                          <span className="tabular-nums whitespace-nowrap text-muted-foreground">{d.responses} {d.responses === 1 ? "respuesta" : "respuestas"}</span></li>
                      ))}
                    </ol>
                  )}
                </Card>
              </div>
            </section>

            <section aria-labelledby="geo2-detail" className="space-y-3">
              <h2 id="geo2-detail" className="text-base font-semibold">Detalle por celda</h2>
              <Card className="p-4 space-y-4">
                <div className="grid gap-3 grid-cols-2 md:grid-cols-5">
                  <FilterSelect id="g2-platform" label="Plataforma" value={f.platform} onChange={(v) => setParam("plataforma", v)} options={GEO_PLATFORMS.map((p) => [p, GEO_PLATFORM_LABELS[p]])} />
                  <FilterSelect id="g2-topic" label="Tema" value={f.topic} onChange={(v) => setParam("tema", v)} options={GEO_V2_TOPICS.map((t) => [t, t])} />
                  <FilterSelect id="g2-status" label="Estado" value={f.status} onChange={(v) => setParam("estado", v)} options={Object.entries(STATUS_LABELS)} />
                  <FilterSelect id="g2-signal" label="Señal" value={f.signal} onChange={(v) => setParam("senal", v)}
                    options={[["recomienda", "Recomienda"], ["menciona", "Menciona"], ["cita", "Cita el dominio"], ["ninguna", "Ninguna señal"]]} />
                  <div className="space-y-1">
                    <Label htmlFor="g2-text" className="text-xs">Buscar</Label>
                    <Input id="g2-text" className="h-9" value={f.text} onChange={(e) => setParam("q", e.target.value)} placeholder="Texto" />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground" aria-live="polite">{filtered.length} de {cells.length} celdas. El CSV exporta las celdas filtradas.</p>
                {cellsQuery.isLoading && <Loader2 className="w-5 h-5 animate-spin" aria-label="Cargando celdas" />}
                <div className="overflow-x-auto">
                  <Table className="min-w-[820px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-10">N.º</TableHead><TableHead>Pregunta</TableHead><TableHead>Plataforma</TableHead><TableHead>Estado</TableHead>
                        <TableHead>Recomienda</TableHead><TableHead>Menciona</TableHead><TableHead>Cita</TableHead><TableHead><span className="sr-only">Acciones</span></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((c) => {
                        const q = questionById.get(c.question_id);
                        const valid = isValidV2(c);
                        return (
                          <TableRow key={c.id}>
                            <TableCell className="tabular-nums">{c.question_id}</TableCell>
                            <TableCell className="max-w-xs"><span className="block text-sm">{q?.prompt}</span>
                              <span className="text-xs text-muted-foreground">{q?.topic} · {GEO_V2_INTENT_LABELS[q?.intent ?? ""]}</span></TableCell>
                            <TableCell>{GEO_PLATFORM_LABELS[c.platform as GeoPlatform]}</TableCell>
                            <TableCell>
                              <Badge variant={c.status === "error" ? "destructive" : c.status === "answered" ? "default" : "outline"}>{STATUS_LABELS[c.status]}</Badge>
                              {c.status === "answered" && <span className="block text-xs text-muted-foreground mt-1">{c.source === "api" ? "API" : "Interfaz"}{c.imported ? " · importada" : ""}{c.is_valid ? "" : " · no válida"}</span>}
                            </TableCell>
                            <TableCell className="text-sm">{yes(c.brand_recommended, valid)}</TableCell>
                            <TableCell className="text-sm">{yes(c.brand_mentioned, valid)}</TableCell>
                            <TableCell className="text-sm">{yes(c.domain_cited, valid)}</TableCell>
                            <TableCell className="text-right">
                              <Button size="sm" variant="outline" onClick={() => setOpenCellId(c.id)}
                                aria-label={`${c.status === "answered" ? "Revisar" : "Cargar"} pregunta ${c.question_id} en ${GEO_PLATFORM_LABELS[c.platform as GeoPlatform]}`}>
                                {c.status === "answered" ? "Revisar" : "Cargar"}
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
                {cellsQuery.isSuccess && filtered.length === 0 && <p className="text-sm text-muted-foreground">Ninguna celda coincide con los filtros.</p>}
              </Card>
            </section>
          </>
        )}
      </main>

      {openCell && <GeoV2CellDialog key={openCell.id} cell={openCell} question={questionById.get(openCell.question_id)} onClose={() => setOpenCellId(null)} onChanged={refresh} />}
    </div>
  );
};

export default AdminGeoV2;
