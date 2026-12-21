import { useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowLeft, Download, KeyRound, Loader2, Play, Radar, Shield } from "lucide-react";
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
import GeoCellDialog from "@/components/geo/GeoCellDialog";
import {
  addSummaryRows, formatPct, GEO_PLATFORM_LABELS, GEO_PLATFORMS, GEO_SOURCE_LABELS, GEO_STATUS_LABELS, geoCsv, geoMonthLabel, geoPct,
  GEO_EXCLUDED_QUESTION_IDS, isScoredQuestion, isValidAnswer, matchesGeoFilters, sourcesByPlatform, splitScoredCells, summarizeCells, topCompetitors,
  type GeoCell, type GeoFilters, type GeoPlatform, type GeoTotals,
} from "@/lib/geoMonitor";

const ALL = "todas";
const caracasMonth = () =>
  `${new Intl.DateTimeFormat("en-CA", { timeZone: "America/Caracas", year: "numeric", month: "2-digit" }).format(new Date())}-01`;
const LINE_STYLES: Record<GeoPlatform, string> = { chatgpt: "6 3", gemini: "2 3", claude: "10 4 2 4", perplexity: "1 5" };

type CollectStatus = { month: string; keys: Record<GeoPlatform, boolean>; keyNames: Record<GeoPlatform, string>; models: Record<GeoPlatform, string> };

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

const AdminGeo = () => {
  const { session, loading: authLoading, isAdmin } = useBrandAuth();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const [openCellId, setOpenCellId] = useState<string | null>(null);
  const [busy, setBusy] = useState<"open" | "collect" | null>(null);
  const enabled = Boolean(session) && isAdmin;
  const currentMonth = caracasMonth();

  const questions = useQuery({
    queryKey: ["geo-questions"], enabled,
    queryFn: async () => {
      const { data, error } = await supabase.from("geo_questions").select("*").order("id");
      if (error) throw error;
      return data;
    },
  });
  const summary = useQuery({
    queryKey: ["geo-summary"], enabled,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("geo_monthly_summary");
      if (error) throw error;
      return data;
    },
  });
  const status = useQuery({
    queryKey: ["geo-collect-status"], enabled,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("geo-collect", { body: { action: "status" } });
      if (error) throw error;
      return data as CollectStatus;
    },
  });

  const months = useMemo(() => [...new Set((summary.data ?? []).map((r) => r.month))].sort().reverse(), [summary.data]);
  const paramMonth = params.get("mes") ? `${params.get("mes")}-01` : "";
  const month = months.includes(paramMonth) ? paramMonth : months.includes(currentMonth) ? currentMonth : months[0] ?? "";

  const cellsQuery = useQuery({
    queryKey: ["geo-cells", month], enabled: enabled && Boolean(month),
    queryFn: async () => {
      const { data, error } = await supabase.from("geo_cells").select("*").eq("month", month).order("question_id").order("platform");
      if (error) throw error;
      return data as GeoCell[];
    },
  });

  // Las preguntas 8 y 9 (comedia y humor) no puntúan: todos los indicadores usan solo `cells`.
  const { scored: cells, excluded } = useMemo(() => splitScoredCells(cellsQuery.data ?? []), [cellsQuery.data]);
  const excludedAnswers = useMemo(() => excluded.filter((c) => c.response_text), [excluded]);
  const scoredQuestions = useMemo(() => (questions.data ?? []).filter((q) => isScoredQuestion(q.id)), [questions.data]);
  const questionById = useMemo(() => new Map((questions.data ?? []).map((q) => [q.id, q])), [questions.data]);
  const topics = useMemo(() => [...new Set(scoredQuestions.map((q) => q.topic))], [scoredQuestions]);
  const filters: GeoFilters = {
    platform: params.get("plataforma") ?? "", topic: params.get("tema") ?? "", status: params.get("estado") ?? "",
    mention: params.get("mencion") ?? "", source: params.get("origen") ?? "", text: params.get("q") ?? "",
  };
  const setParam = (key: string, value: string) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    if (value) next.set(key, value); else next.delete(key);
    return next;
  }, { replace: true });

  const totals = useMemo(() => summarizeCells(cells), [cells]);
  const byPlatform = useMemo(() => GEO_PLATFORMS.map((p) => [p, summarizeCells(cells.filter((c) => c.platform === p))] as const), [cells]);
  const competitors = useMemo(() => topCompetitors(cells, 10), [cells]);
  const sources = useMemo(() => sourcesByPlatform(cells), [cells]);
  const filtered = useMemo(() => cells.filter((c) => matchesGeoFilters(c, questionById.get(c.question_id), filters)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cells, questionById, params]);
  const evolution = useMemo(() => [...months].reverse().map((m) => {
    const rows = (summary.data ?? []).filter((r) => r.month === m);
    const total = addSummaryRows(rows);
    const perPlatform = Object.fromEntries(GEO_PLATFORMS.map((p) => {
      const r = rows.find((x) => x.platform === p);
      return [p, r ? geoPct(r.mentions, r.valid) : null];
    })) as Record<GeoPlatform, number | null>;
    return { month: m, label: m.slice(0, 7), total: geoPct(total.mentions, total.valid), totals: total, ...perPlatform };
  }), [months, summary.data]);
  const hasEvolution = evolution.some((e) => e.totals.valid > 0);
  const openCell = (cellsQuery.data ?? []).find((c) => c.id === openCellId) ?? null;

  if (authLoading) return <div className="p-8"><Loader2 className="w-6 h-6 animate-spin" aria-label="Verificando acceso" /></div>;
  if (!session) return <Navigate to="/dashboard/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["geo-summary"] });
    void queryClient.invalidateQueries({ queryKey: ["geo-cells"] });
  };
  const keys = status.data?.keys;
  const missing = keys ? GEO_PLATFORMS.filter((p) => !keys[p]) : [];
  const anyKey = keys ? GEO_PLATFORMS.some((p) => keys[p]) : false;
  const isCurrent = month === currentMonth;
  const apiPending = (p: GeoPlatform) => cells.filter((c) => c.platform === p && c.source !== "interfaz" && (c.status === "pending" || c.status === "error")).length;

  const openMonth = async () => {
    setBusy("open");
    const { error } = await supabase.rpc("geo_admin_open_month");
    setBusy(null);
    if (error) return toast.error("No se pudo abrir el mes.");
    toast.success("Mes abierto con sus celdas.");
    refresh();
  };
  const collectAll = async () => {
    const names = GEO_PLATFORMS.filter((p) => keys?.[p]).map((p) => GEO_PLATFORM_LABELS[p]).join(", ");
    if (!confirm(`Esto hace llamadas de pago a las API de ${names} para las celdas pendientes del mes. ¿Continuar?`)) return;
    setBusy("collect");
    const { data, error } = await supabase.functions.invoke("geo-collect", { body: { action: "collect" } });
    setBusy(null);
    if (error) return toast.error("No se pudo ejecutar la recolección.");
    toast.success(`Recolección: ${data.answered} respondidas, ${data.errors} con error, ${data.skipped} sin procesar en esta pasada.`);
    refresh();
  };
  const exportCsv = () => {
    const blob = new Blob([geoCsv(filtered, questions.data ?? [])], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `monitor-geo-${month.slice(0, 7)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const ratio = (n: number, d: number) => `${n} de ${d}`;
  const row = (t: GeoTotals) => (
    <>
      <TableCell className="tabular-nums">{ratio(t.answered, t.cells)}</TableCell>
      <TableCell className="tabular-nums">{t.valid}</TableCell>
      <TableCell className="tabular-nums">{formatPct(geoPct(t.mentions, t.valid))} <span className="text-muted-foreground">({t.mentions})</span></TableCell>
      <TableCell className="tabular-nums">{t.ordered ? ratio(t.first, t.ordered) : "Sin orden"}</TableCell>
      <TableCell className="tabular-nums">{t.ordered ? ratio(t.top3, t.ordered) : "Sin orden"}</TableCell>
    </>
  );
  const loadError = questions.isError || summary.isError || cellsQuery.isError;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Monitor GEO · Administración</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 max-w-6xl flex flex-wrap items-center gap-3 justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <Button asChild variant="ghost" size="sm">
              <Link to="/dashboard/admin"><ArrowLeft className="w-4 h-4 mr-1.5" /> Administración</Link>
            </Button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold flex items-center gap-2"><Radar className="w-5 h-5 text-primary" aria-hidden="true" /> Monitor GEO</h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1"><Shield className="w-3 h-3" aria-hidden="true" /> Privado · solo administradores</p>
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <div className="space-y-1">
              <Label htmlFor="geo-month" className="text-xs">Mes (hora de Caracas)</Label>
              <Select value={month} onValueChange={(v) => setParam("mes", v.slice(0, 7))} disabled={!months.length}>
                <SelectTrigger id="geo-month" className="h-9 w-48"><SelectValue placeholder="Sin meses abiertos" /></SelectTrigger>
                <SelectContent>
                  {months.map((m) => <SelectItem key={m} value={m}>{geoMonthLabel(m)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button asChild variant="outline" size="sm" className="h-9"><Link to="/admin/geo-v2">Versión 2 (50 preguntas)</Link></Button>
            <Button variant="outline" size="sm" className="h-9" onClick={exportCsv} disabled={!filtered.length}>
              <Download className="w-4 h-4 mr-1.5" /> Exportar CSV
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-6xl space-y-6">
        {loadError && <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">No se pudieron cargar los datos del monitor.</p>}

        {summary.isSuccess && !months.includes(currentMonth) && (
          <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">El mes de {geoMonthLabel(currentMonth)} todavía no está abierto.</p>
            <Button size="sm" onClick={openMonth} disabled={busy !== null}>
              {busy === "open" && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />} Abrir mes actual
            </Button>
          </Card>
        )}

        <p className="text-sm text-muted-foreground max-w-3xl">
          {scoredQuestions.length || 18} preguntas fijas en español, sin nombrar la marca, repetidas en ChatGPT, Gemini, Claude y Perplexity:
          {" "}{scoredQuestions.length || 18} por plataforma. Las preguntas {GEO_EXCLUDED_QUESTION_IDS.join(" y ")} (comedia y humor) ya no puntúan ni se recolectan.
          Todo lo que se muestra sale de respuestas guardadas; una celda sin respuesta no cuenta en ningún indicador.
        </p>

        <section aria-labelledby="geo-kpis" className="space-y-3">
          <h2 id="geo-kpis" className="text-base font-semibold">{month ? `Resultados de ${geoMonthLabel(month)}` : "Resultados"}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Kpi label="Cobertura" value={formatPct(geoPct(totals.answered, totals.cells))} detail={`${ratio(totals.answered, totals.cells)} celdas respondidas`} />
            <Kpi label="Menciones de la marca" value={formatPct(geoPct(totals.mentions, totals.valid))} detail={`${ratio(totals.mentions, totals.valid)} respuestas válidas`} />
            <Kpi label="Primera posición" value={totals.ordered ? String(totals.first) : "Sin datos"} detail={`de ${totals.ordered} respuestas válidas con orden`} />
            <Kpi label="Top 3" value={totals.ordered ? String(totals.top3) : "Sin datos"} detail={`de ${totals.ordered} respuestas válidas con orden`} />
          </div>
          <Card className="overflow-x-auto">
            <Table className="min-w-[640px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Plataforma</TableHead><TableHead>Respondidas</TableHead><TableHead>Válidas</TableHead>
                  <TableHead>Menciones</TableHead><TableHead>Primera posición</TableHead><TableHead>Top 3</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {byPlatform.map(([p, t]) => <TableRow key={p}><TableCell className="font-medium">{GEO_PLATFORM_LABELS[p]}</TableCell>{row(t)}</TableRow>)}
                <TableRow className="font-semibold"><TableCell>Total</TableCell>{row(totals)}</TableRow>
              </TableBody>
            </Table>
          </Card>
        </section>

        <section aria-labelledby="geo-collect" className="space-y-3">
          <h2 id="geo-collect" className="text-base font-semibold">Recolección</h2>
          <Card className="p-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              Hay dos orígenes y no son equivalentes: <strong className="text-foreground">API oficial</strong> (el servidor pregunta al modelo con búsqueda web)
              e <strong className="text-foreground">interfaz</strong> (la respuesta que ve una persona en la aplicación, pegada a mano). Cada celda indica el suyo.
            </p>
            {status.isLoading && <Loader2 className="w-4 h-4 animate-spin" aria-label="Comprobando claves" />}
            {status.isError && <p className="text-sm text-destructive">No se pudo comprobar el estado de las claves.</p>}
            {status.data && (
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {GEO_PLATFORMS.map((p) => (
                  <li key={p} className="rounded-lg border border-border p-3 text-sm">
                    <p className="font-semibold">{GEO_PLATFORM_LABELS[p]}</p>
                    <p className={status.data.keys[p] ? "text-foreground" : "text-destructive"}>
                      <KeyRound className="inline w-3.5 h-3.5 mr-1" aria-hidden="true" />
                      {status.data.keys[p] ? "Clave de servidor disponible" : "Pendiente: falta la clave"}
                    </p>
                    <p className="text-xs text-muted-foreground break-all">
                      {status.data.keys[p] ? `Modelo: ${status.data.models[p]}` : status.data.keyNames[p]}
                    </p>
                    <p className="text-xs text-muted-foreground">{apiPending(p)} celdas por recolectar</p>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm" onClick={collectAll} disabled={!anyKey || !isCurrent || busy !== null}>
                {busy === "collect" ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Play className="w-4 h-4 mr-1.5" />} Recolectar pendientes por API
              </Button>
              <p className="text-xs text-muted-foreground max-w-xl">
                {!status.data ? "" : !anyKey
                  ? "Sin claves de servidor no se hace ninguna llamada. Mientras tanto puedes pegar las respuestas a mano en cada celda."
                  : !isCurrent ? "La API solo recolecta el mes en curso, para no fechar respuestas nuevas en meses pasados."
                  : missing.length ? `Se recolectará solo en las plataformas con clave. Faltan: ${missing.map((p) => GEO_PLATFORM_LABELS[p]).join(", ")}.`
                  : "Nunca reemplaza respuestas ya guardadas ni celdas pegadas a mano."}
              </p>
            </div>
          </Card>
        </section>

        <section aria-labelledby="geo-evolution" className="space-y-3">
          <h2 id="geo-evolution" className="text-base font-semibold">Evolución mensual de menciones</h2>
          <Card className="p-4 space-y-4">
            {hasEvolution ? (
              <div className="h-64" role="img" aria-label="Porcentaje de respuestas válidas que mencionan la marca, por mes y plataforma">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={evolution} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis domain={[0, 100]} unit=" %" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", color: "hsl(var(--foreground))" }}
                      formatter={(value: number) => `${value.toLocaleString("es-VE")} %`} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="total" name="Total" stroke="hsl(var(--primary))" strokeWidth={3} connectNulls={false} />
                    {GEO_PLATFORMS.map((p) => (
                      <Line key={p} type="monotone" dataKey={p} name={GEO_PLATFORM_LABELS[p]} stroke="hsl(var(--foreground))"
                        strokeWidth={1.5} strokeDasharray={LINE_STYLES[p]} connectNulls={false} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Aún no hay respuestas válidas guardadas. La gráfica aparecerá con la primera.</p>
            )}
            <div className="overflow-x-auto">
              <Table className="min-w-[640px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Mes</TableHead><TableHead>Cobertura</TableHead><TableHead>Menciones</TableHead>
                    {GEO_PLATFORMS.map((p) => <TableHead key={p}>{GEO_PLATFORM_LABELS[p]}</TableHead>)}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...evolution].reverse().map((e) => (
                    <TableRow key={e.month}>
                      <TableCell className="font-medium">{geoMonthLabel(e.month)}</TableCell>
                      <TableCell className="tabular-nums">{ratio(e.totals.answered, e.totals.cells)}</TableCell>
                      <TableCell className="tabular-nums">{formatPct(e.total)}</TableCell>
                      {GEO_PLATFORMS.map((p) => <TableCell key={p} className="tabular-nums">{formatPct(e[p])}</TableCell>)}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section aria-labelledby="geo-competitors" className="space-y-3">
            <h2 id="geo-competitors" className="text-base font-semibold">Top 10 de otros podcasts nombrados</h2>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-3">Por respuestas válidas distintas que los nombran. No incluye a Vacílate Esto ni a sus formatos.</p>
              {competitors.length === 0 ? <p className="text-sm text-muted-foreground">Sin datos todavía.</p> : (
                <ol className="space-y-2">
                  {competitors.map((c, i) => (
                    <li key={c.name} className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="min-w-0"><span className="text-muted-foreground tabular-nums mr-2">{i + 1}.</span><span className="font-medium break-words">{c.name}</span>
                        <span className="block text-xs text-muted-foreground">{c.platforms.map((p) => GEO_PLATFORM_LABELS[p]).join(", ")}</span></span>
                      <span className="tabular-nums whitespace-nowrap">{c.responses} {c.responses === 1 ? "respuesta" : "respuestas"}</span>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </section>

          <section aria-labelledby="geo-sources" className="space-y-3">
            <h2 id="geo-sources" className="text-base font-semibold">Fuentes citadas por plataforma</h2>
            <Card className="p-4 space-y-4">
              {GEO_PLATFORMS.map((p) => (
                <div key={p}>
                  <h3 className="text-sm font-semibold">{GEO_PLATFORM_LABELS[p]} <span className="font-normal text-muted-foreground">({sources[p].length})</span></h3>
                  {sources[p].length === 0 ? <p className="text-xs text-muted-foreground">Sin URL guardadas.</p> : (
                    <ul className="mt-1 space-y-1 max-h-40 overflow-y-auto pr-1">
                      {sources[p].map((s) => (
                        <li key={s.url} className="flex justify-between gap-3 text-xs">
                          <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="text-primary underline underline-offset-2 break-all" title={s.title}>{s.url}</a>
                          <span className="tabular-nums whitespace-nowrap text-muted-foreground">{s.responses}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </Card>
          </section>
        </div>

        <section aria-labelledby="geo-excluded" className="space-y-3">
          <h2 id="geo-excluded" className="text-base font-semibold">Clasificación no deseada: comedia y humor</h2>
          <Card className="p-4 space-y-3">
            <p className="text-sm text-muted-foreground max-w-3xl">
              Las preguntas {GEO_EXCLUDED_QUESTION_IDS.join(" y ")} preguntan por podcasts de comedia y humor, una categoría en la que la marca no busca aparecer.
              Sus respuestas se conservan tal como llegaron, pero no cuentan en posicionamiento, cobertura, histórico, ranking ni exportación.
            </p>
            {excludedAnswers.length === 0 ? <p className="text-sm text-muted-foreground">Sin respuestas guardadas para estas preguntas en este mes.</p> : (
              <div className="overflow-x-auto">
                <Table className="min-w-[640px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">N.º</TableHead><TableHead>Pregunta</TableHead><TableHead>Plataforma</TableHead>
                      <TableHead>Origen</TableHead><TableHead>Nombra la marca</TableHead><TableHead><span className="sr-only">Acciones</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {excludedAnswers.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="tabular-nums">{c.question_id}</TableCell>
                        <TableCell className="max-w-xs text-sm">{questionById.get(c.question_id)?.prompt}</TableCell>
                        <TableCell>{GEO_PLATFORM_LABELS[c.platform as GeoPlatform]}</TableCell>
                        <TableCell className="text-sm">{c.source === "api" ? "API oficial" : "Interfaz"}</TableCell>
                        <TableCell className="text-sm">{c.brand_mentioned === null ? "Sin dato" : c.brand_mentioned ? "Sí" : "No"}</TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="outline" onClick={() => setOpenCellId(c.id)}
                            aria-label={`Ver respuesta de la pregunta ${c.question_id} en ${GEO_PLATFORM_LABELS[c.platform as GeoPlatform]}`}>
                            Ver respuesta
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </section>

        <section aria-labelledby="geo-detail" className="space-y-3">
          <h2 id="geo-detail" className="text-base font-semibold">Detalle por celda</h2>
          <Card className="p-4 space-y-4">
            <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
              <FilterSelect id="f-platform" label="Plataforma" value={filters.platform} onChange={(v) => setParam("plataforma", v)}
                options={GEO_PLATFORMS.map((p) => [p, GEO_PLATFORM_LABELS[p]])} />
              <FilterSelect id="f-topic" label="Tema" value={filters.topic} onChange={(v) => setParam("tema", v)} options={topics.map((t) => [t, t])} />
              <FilterSelect id="f-status" label="Estado" value={filters.status} onChange={(v) => setParam("estado", v)}
                options={Object.entries(GEO_STATUS_LABELS)} />
              <FilterSelect id="f-source" label="Origen" value={filters.source} onChange={(v) => setParam("origen", v)}
                options={[["api", "API oficial"], ["interfaz", "Interfaz"]]} />
              <FilterSelect id="f-mention" label="Mención" value={filters.mention} onChange={(v) => setParam("mencion", v)}
                options={[["si", "Menciona la marca"], ["no", "No la menciona"]]} />
              <div className="space-y-1">
                <Label htmlFor="f-text" className="text-xs">Buscar</Label>
                <Input id="f-text" className="h-9" value={filters.text} onChange={(e) => setParam("q", e.target.value)} placeholder="Texto o podcast" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground" aria-live="polite">{filtered.length} de {cells.length} celdas. El CSV exporta las celdas filtradas.</p>
            {cellsQuery.isLoading && <Loader2 className="w-5 h-5 animate-spin" aria-label="Cargando celdas" />}
            <div className="overflow-x-auto">
              <Table className="min-w-[760px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">N.º</TableHead><TableHead>Pregunta</TableHead><TableHead>Plataforma</TableHead><TableHead>Estado</TableHead>
                    <TableHead>Origen</TableHead><TableHead>Mención</TableHead><TableHead>Posición</TableHead><TableHead><span className="sr-only">Acciones</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((c) => {
                    const q = questionById.get(c.question_id);
                    const valid = isValidAnswer(c);
                    return (
                      <TableRow key={c.id}>
                        <TableCell className="tabular-nums">{c.question_id}</TableCell>
                        <TableCell className="max-w-xs"><span className="block text-sm">{q?.prompt}</span><span className="text-xs text-muted-foreground">{q?.topic}</span></TableCell>
                        <TableCell>{GEO_PLATFORM_LABELS[c.platform as GeoPlatform]}</TableCell>
                        <TableCell>
                          <Badge variant={c.status === "error" ? "destructive" : c.status === "answered" ? "default" : "outline"}>{GEO_STATUS_LABELS[c.status]}</Badge>
                          {c.status === "answered" && !c.is_valid && <span className="block text-xs text-muted-foreground mt-1">No válida</span>}
                        </TableCell>
                        <TableCell className="text-sm">{c.source ? (c.source === "api" ? "API oficial" : "Interfaz") : "Sin respuesta"}</TableCell>
                        <TableCell className="text-sm">{valid ? (c.brand_mentioned ? "Sí" : "No") : "Sin dato"}</TableCell>
                        <TableCell className="text-sm tabular-nums">{valid && c.brand_mentioned ? (c.has_order ? c.brand_position ?? "Fuera de la lista" : "Sin orden") : "Sin dato"}</TableCell>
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
      </main>

      {openCell && (
        <GeoCellDialog key={openCell.id} cell={openCell} question={questionById.get(openCell.question_id)}
          canCollect={isCurrent && isScoredQuestion(openCell.question_id) && Boolean(keys?.[openCell.platform as GeoPlatform])}
          onClose={() => setOpenCellId(null)} onChanged={refresh} />
      )}
    </div>
  );
};

export default AdminGeo;
