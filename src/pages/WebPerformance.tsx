import { useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Copy, Info, Loader2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useBrandAuth } from "@/hooks/useBrandAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WEB_REFERENCE } from "@/data/webReference";
import { buildUtmUrl, SHARE_LABEL } from "@/lib/utm";
import {
  addDays, AI_LABEL, aiReferrals, byChannel, caracasToday, CHANNEL_LABEL, detectSignals, EMPTY_REPORT,
  pct, providerGaps, sharesByNetwork, type WebReport,
} from "@/lib/webPerformance";

const RANGES = [7, 28, 90] as const;
const nf = new Intl.NumberFormat("es-VE");
const regions = new Intl.DisplayNames(["es"], { type: "region" });
const countryName = (code: string) => {
  if (code === "ZZ") return "Sin identificar";
  try { return regions.of(code) ?? code; } catch { return code; }
};
const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("es-VE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const Kpi = ({ label, value, hint }: { label: string; value: number; hint?: string }) => (
  <Card className="p-4">
    <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
    <p className="text-2xl font-bold tabular-nums mt-1">{nf.format(value)}</p>
    {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
  </Card>
);

const Block = ({ id, title, note, children }: { id: string; title: string; note?: string; children: React.ReactNode }) => (
  <section aria-labelledby={id} className="bg-card border border-border rounded-2xl p-5 sm:p-6 min-w-0">
    <h3 id={id} className="text-base font-semibold">{title}</h3>
    {note && <p className="text-sm text-muted-foreground mt-1">{note}</p>}
    <div className="mt-4 overflow-x-auto">{children}</div>
  </section>
);

const Empty = () => <p className="text-sm text-muted-foreground">Todavía no hay datos en este rango.</p>;

const SimpleTable = ({ head, rows }: { head: string[]; rows: (string | number)[][] }) =>
  rows.length === 0 ? <Empty /> : (
    <Table>
      <TableHeader>
        <TableRow>{head.map((h, i) => <TableHead key={h} className={i ? "text-right" : ""}>{h}</TableHead>)}</TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r, i) => (
          <TableRow key={i}>
            {r.map((c, j) => (
              <TableCell key={j} className={j ? "text-right tabular-nums" : "break-all"}>{typeof c === "number" ? nf.format(c) : c}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

const UtmGenerator = () => {
  const [f, setF] = useState({ path: "/blog", source: "", medium: "", campaign: "", content: "" });
  const touched = f.source || f.medium || f.campaign;
  const result = useMemo(() => buildUtmUrl(f), [f]);
  const field = (key: keyof typeof f, label: string, placeholder: string) => (
    <div>
      <Label htmlFor={`utm-${key}`}>{label}</Label>
      <Input id={`utm-${key}`} value={f[key]} placeholder={placeholder} autoComplete="off"
        onChange={(e) => setF((p) => ({ ...p, [key]: e.target.value }))} />
    </div>
  );
  const copy = async () => {
    if (!result.ok) return;
    try { await navigator.clipboard.writeText(result.url); toast.success("Enlace copiado"); }
    catch { toast.error("No se pudo copiar; selecciona el enlace y cópialo a mano."); }
  };
  return (
    <section aria-labelledby="utm-titulo" className="bg-card border border-border rounded-2xl p-5 sm:p-6">
      <h2 id="utm-titulo" className="text-lg font-semibold">Generador de enlaces con UTM</h2>
      <p className="text-sm text-muted-foreground mt-1">
        Para enlaces que se publican fuera del sitio: redes, boletín, notas de prensa, anuncios. No los uses en enlaces dentro
        del sitio, porque reemplazarían la fuente real de la visita. Los acentos y espacios se convierten solos.
      </p>
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        {field("path", "Página del sitio", "/blog/historia-de-la-arepa")}
        {field("source", "Fuente (dónde se publica)", "instagram, boletin, whatsapp")}
        {field("medium", "Medio", "social, email, prensa")}
        {field("campaign", "Campaña", "lanzamiento_articulos_enero")}
        {field("content", "Contenido (opcional)", "historia, biografia")}
      </div>
      <div className="mt-4" aria-live="polite">
        {!touched ? (
          <p className="text-sm text-muted-foreground">Completa fuente, medio y campaña para generar el enlace.</p>
        ) : result.ok ? (
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <code data-testid="utm-resultado" className="flex-1 text-sm bg-muted rounded-lg px-3 py-2 break-all">{result.url}</code>
            <Button type="button" variant="outline" size="sm" onClick={copy}><Copy className="w-4 h-4 mr-1.5" /> Copiar</Button>
          </div>
        ) : (
          <p className="text-sm text-destructive" role="alert">{"error" in result ? result.error : ""}</p>
        )}
      </div>
    </section>
  );
};

const Reference = () => {
  const { metricool, lovable } = WEB_REFERENCE;
  const gaps = providerGaps(metricool, lovable);
  const provider = (p: typeof metricool | typeof lovable, accessNote: string) => (
    <Card className="p-5 min-w-0">
      <h3 className="font-semibold">{p.name}</h3>
      <dl className="mt-3 space-y-1 text-sm">
        {p.totals.map((t) => (
          <div key={t.label} className="flex justify-between gap-4"><dt className="text-muted-foreground">{t.label}</dt><dd className="font-semibold tabular-nums">{nf.format(t.value)}</dd></div>
        ))}
      </dl>
      <h4 className="text-xs uppercase tracking-wide text-muted-foreground mt-5 mb-2">Países informados</h4>
      <dl className="space-y-1 text-sm">
        {p.countries.map((c) => (
          <div key={c.code} className="flex justify-between gap-4"><dt>{countryName(c.code)}</dt><dd className="tabular-nums">{nf.format(c.value)}</dd></div>
        ))}
      </dl>
      <h4 className="text-xs uppercase tracking-wide text-muted-foreground mt-5 mb-2">{accessNote}</h4>
      <dl className="space-y-1 text-sm">
        {p.accesses.map((a) => (
          <div key={a.source} className="flex justify-between gap-4"><dt>{a.source}</dt><dd className="tabular-nums">{nf.format(a.value)}</dd></div>
        ))}
      </dl>
    </Card>
  );
  return (
    <section aria-labelledby="referencia-titulo" className="space-y-4">
      <div>
        <h2 id="referencia-titulo" className="text-lg font-semibold">Referencia histórica por proveedor</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {WEB_REFERENCE.label}. Cifras fijas, tal como las reportó cada proveedor. Cada uno cuenta con su propio método: no se
          suman entre sí ni con la medición propia, y solo aparecen los países y fuentes que se informaron.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {provider(metricool, `Accesos por fuente (${nf.format(metricool.accessesTotal)} en total)`)}
        {provider(lovable, "Fuentes informadas")}
      </div>
      {gaps.length > 0 && (
        <Card className="p-5">
          <h3 className="font-semibold">Diferencias entre proveedores en el mismo periodo</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Países donde un proveedor informa al menos tres veces lo que informa el otro. Es una observación: con estos datos
            no se puede establecer la causa.
          </p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {gaps.map((g) => (
              <li key={g.code}>
                <strong>{countryName(g.code)}:</strong> {metricool.name} {nf.format(g.a)} · {lovable.name} {nf.format(g.b)} ({g.ratio} veces más en {g.higher}).
              </li>
            ))}
          </ul>
        </Card>
      )}
    </section>
  );
};

const WebPerformance = () => {
  const { session, loading: authLoading, isAdmin } = useBrandAuth();
  const [params, setParams] = useSearchParams();
  const days = RANGES.find((d) => String(d) === params.get("dias")) ?? 28;
  const to = caracasToday();
  const from = addDays(to, -(days - 1));
  const enabled = Boolean(session) && isAdmin;

  const report = useQuery({
    queryKey: ["web-stats-report", from, to], enabled,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("web_stats_report", { p_from: from, p_to: to });
      if (error) throw error;
      return (data ?? EMPTY_REPORT) as unknown as WebReport;
    },
  });

  if (authLoading) return <div className="p-8"><Loader2 className="w-6 h-6 animate-spin" aria-label="Verificando acceso" /></div>;
  if (!session) return <Navigate to="/dashboard/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  const r = report.data ?? EMPTY_REPORT;
  const signals = detectSignals(r, countryName);
  const channels = byChannel(r);

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
        <header className="space-y-3">
          <Button asChild variant="ghost" size="sm" className="-ml-2">
            <Link to="/dashboard/admin"><ArrowLeft className="w-4 h-4 mr-1.5" /> Administración</Link>
          </Button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Rendimiento web</h1>
          <p className="text-muted-foreground max-w-3xl">
            Tres lecturas separadas del sitio público: la medición propia desde que se activó, y la referencia histórica de
            Metricool y de Lovable Analytics. Ninguna se mezcla con las otras.
          </p>
        </header>

        <section aria-labelledby="propia-titulo" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="propia-titulo" className="text-lg font-semibold">Medición propia del sitio</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {r.first_day ? `Con datos desde el ${longDate(r.first_day)}.` : "Empezará a registrar cuando el sitio se publique con este cambio."}{" "}
                Rango: {longDate(from)} al {longDate(to)} (hora de Caracas).
              </p>
            </div>
            <div className="flex gap-1.5" role="group" aria-label="Rango de días">
              {RANGES.map((d) => (
                <Button key={d} size="sm" variant={d === days ? "default" : "outline"} aria-pressed={d === days}
                  onClick={() => setParams((p) => { const n = new URLSearchParams(p); n.set("dias", String(d)); return n; }, { replace: true })}>
                  {d} días
                </Button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 text-sm text-muted-foreground bg-muted/40 border border-border rounded-xl p-4">
            <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <p>
              Cuenta vistas de página y entradas al sitio, solo en el dominio público y en páginas públicas. No guarda
              direcciones IP ni identifica personas, por eso no calcula visitantes únicos. No registra a quien tiene activada
              la señal de privacidad del navegador, ni vistas previas, ni el panel privado.
            </p>
          </div>

          {report.isLoading ? (
            <div className="py-8"><Loader2 className="w-6 h-6 animate-spin" aria-label="Cargando datos" /></div>
          ) : report.isError ? (
            <p role="alert" className="text-sm text-destructive">No se pudo leer la medición. Recarga la página para intentarlo de nuevo.</p>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Kpi label="Vistas de página" value={r.totals.views} />
                <Kpi label="Entradas al sitio" value={r.totals.landings} hint="Llegadas desde fuera" />
                <Kpi label="Compartidos del blog" value={r.totals.shares} hint="Clics en los botones" />
                <Kpi label="Vistas automatizadas" value={r.totals.bot_views} hint="Fuera de los totales" />
              </div>

              <div className="grid lg:grid-cols-2 gap-4">
                <Block id="fuentes" title="Fuentes de las entradas" note="De dónde llegó cada entrada al sitio.">
                  {channels.length > 0 && (
                    <ul className="flex flex-wrap gap-2 mb-4 text-sm">
                      {channels.map((c) => (
                        <li key={c.channel} className="px-2.5 py-1 rounded-full bg-muted">
                          {CHANNEL_LABEL[c.channel] ?? c.channel}: <strong className="tabular-nums">{nf.format(c.landings)}</strong> ({pct(c.landings, r.totals.landings)}%)
                        </li>
                      ))}
                    </ul>
                  )}
                  <SimpleTable head={["Fuente", "Canal", "Entradas"]}
                    rows={r.sources.slice(0, 25).map((s) => [s.source, CHANNEL_LABEL[s.channel] ?? s.channel, s.landings])} />
                </Block>

                <Block id="ia" title="Referidos desde asistentes de IA"
                  note="Entradas cuyo referente o etiqueta de origen es uno de estos asistentes. Muchos asistentes no envían referente, así que el número real puede ser mayor.">
                  <SimpleTable head={["Asistente", "Entradas"]} rows={aiReferrals(r).map((a) => [AI_LABEL[a.source], a.landings])} />
                </Block>

                <Block id="paises" title="Países" note="País que informa la red o, si no lo informa, estimado por la zona horaria del dispositivo. Es aproximado; la dirección IP no se lee ni se guarda.">
                  <SimpleTable head={["País", "Vistas", "Entradas", "Entradas directas"]}
                    rows={r.countries.slice(0, 25).map((c) => [countryName(c.country), c.views, c.landings, c.direct_landings])} />
                </Block>

                <Block id="paginas" title="Páginas más vistas">
                  <SimpleTable head={["Página", "Vistas", "Entradas"]} rows={r.pages.slice(0, 25).map((p) => [p.path, p.views, p.landings])} />
                </Block>

                <Block id="campanas" title="Campañas con UTM" note="Entradas que llegaron con un enlace etiquetado.">
                  <SimpleTable head={["Campaña", "Fuente", "Entradas"]} rows={r.campaigns.map((c) => [c.campaign, c.source, c.landings])} />
                </Block>

                <Block id="compartidos" title="Compartidos del blog por red" note="Clics en los botones de compartir de cada artículo.">
                  <SimpleTable head={["Red", "Clics"]}
                    rows={sharesByNetwork(r).map((s) => [SHARE_LABEL[s.network as keyof typeof SHARE_LABEL] ?? s.network, s.count])} />
                  {r.shares.length > 0 && (
                    <div className="mt-4">
                      <SimpleTable head={["Artículo", "Red", "Clics"]}
                        rows={r.shares.slice(0, 15).map((s) => [s.path, SHARE_LABEL[s.network as keyof typeof SHARE_LABEL] ?? s.network, s.count])} />
                    </div>
                  )}
                </Block>
              </div>

              <section aria-labelledby="senales" className="bg-card border border-border rounded-2xl p-5 sm:p-6">
                <h3 id="senales" className="text-base font-semibold flex items-center gap-2">
                  <TriangleAlert className="w-4 h-4" aria-hidden="true" /> Señales orientativas de tráfico inusual
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Reglas fijas sobre la medición propia: un día con al menos el triple de la mediana, un país con casi todas sus
                  entradas directas, muchas vistas automatizadas o sin país. Señalan dónde mirar; no prueban que el tráfico sea
                  falso ni explican su origen.
                </p>
                {signals.length === 0 ? (
                  <p className="text-sm mt-4">Ninguna regla se activa en este rango.</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {signals.map((s) => (
                      <li key={s.id} className="border border-border rounded-xl p-3">
                        <p className="font-medium text-sm">{s.title}</p>
                        <p className="text-sm text-muted-foreground">{s.detail}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </section>

        <Reference />
        <UtmGenerator />
      </div>
    </main>
  );
};

export default WebPerformance;
