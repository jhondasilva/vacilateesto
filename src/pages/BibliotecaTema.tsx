import { Helmet } from "react-helmet-async";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FragmentList from "@/components/FragmentList";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import NotFound from "./NotFound";
import { SITE } from "@/lib/seo";
import {
  BIBLIOTECA_NAME, BIBLIOTECA_NOTE, BIBLIOTECA_PATH, COLLECTION_NAME, bibliotecaPath, filterFragments, LIBRARY_THEMES, libraryThemeBySlug, themeDescription, themeJsonLd, themeTitle,
  type Fragment, type ThemeFile,
} from "@/data/biblioteca";

const PAGE_SIZE = 12;
const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const KINDS = [["todos", "Todo"], ["episodio", "Episodios"], ["short", "Shorts"]] as const;

const BibliotecaTema = () => {
  const { slug = "" } = useParams();
  const theme = libraryThemeBySlug(slug);
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const kind = (KINDS.find(([k]) => k === params.get("tipo"))?.[0] ?? "todos") as "todos" | Fragment["kind"];
  const shown = Math.max(PAGE_SIZE, Number(params.get("ver")) || PAGE_SIZE);
  const full = useQuery({
    queryKey: ["biblioteca", slug],
    enabled: Boolean(theme),
    staleTime: Infinity,
    queryFn: async () => {
      const res = await fetch(`/biblioteca/${slug}.json`);
      if (!res.ok) throw new Error("No se pudieron cargar los fragmentos");
      return (await res.json()) as ThemeFile;
    },
  });
  if (!theme) return <NotFound />;

  const set = (changes: Record<string, string | null>) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [k, v] of Object.entries(changes)) (v ? next.set(k, v) : next.delete(k));
      return next;
    }, { replace: true });
  // Mientras llega la lista completa se muestran los fragmentos que ya vienen con la página.
  const all = full.data?.fragments ?? theme.preview;
  const matches = filterFragments(all, query, kind);
  const visible = matches.slice(0, shown);
  const url = `${SITE}${bibliotecaPath(theme.slug)}`;
  const title = themeTitle(theme);
  const description = themeDescription(theme);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <script type="application/ld+json">{JSON.stringify(themeJsonLd(theme))}</script>
      </Helmet>
      <Header />
      <main>
        <section className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="container mx-auto px-4 max-w-4xl">
            <nav aria-label="Ruta de navegación" className="mb-6 font-body text-sm text-background/70">
              <Link to="/" className="hover:text-primary">Inicio</Link> · <Link to={BIBLIOTECA_PATH} className="hover:text-primary">{BIBLIOTECA_NAME}</Link> · <Link to={`${BIBLIOTECA_PATH}#coleccion-venezolanidad`} className="hover:text-primary">{COLLECTION_NAME}</Link>
            </nav>
            <h1 className="font-display font-black text-4xl sm:text-6xl tracking-[-0.045em] leading-[0.98]">{theme.name}</h1>
            {theme.intro.map((p) => (
              <p key={p} className="font-body text-background/85 text-base sm:text-lg leading-relaxed mt-5 max-w-3xl">{p}</p>
            ))}
            <p className="font-body text-background/60 text-sm mt-5">
              {theme.total} fragmentos · {theme.episodeCount} episodios{theme.shortCount ? ` · ${theme.shortCount} shorts` : ""}
            </p>
          </div>
        </section>

        <section aria-labelledby="fragmentos-titulo" className="py-12 sm:py-14">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 id="fragmentos-titulo" className="font-display font-black text-2xl sm:text-3xl tracking-[-0.03em]">Fragmentos de las transcripciones</h2>
            <p className="font-body text-sm text-muted-foreground leading-relaxed mt-2">{BIBLIOTECA_NOTE}</p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => set({ q: e.target.value || null, ver: null })}
                  placeholder={`Buscar dentro de ${theme.name.toLowerCase()}`}
                  aria-label={`Buscar dentro de ${theme.name}`}
                  className="pl-9 border-2 border-foreground"
                />
              </div>
              <div role="group" aria-label="Tipo de contenido" className="flex gap-2">
                {KINDS.map(([k, label]) => (
                  <Button key={k} type="button" size="sm" variant={kind === k ? "default" : "outline"} aria-pressed={kind === k}
                    onClick={() => set({ tipo: k === "todos" ? null : k, ver: null })} className="border-2 border-foreground">
                    {label}
                  </Button>
                ))}
              </div>
            </div>
            <p className="font-body text-sm text-muted-foreground mt-3" aria-live="polite" data-testid="conteo-fragmentos">
              {full.isLoading ? "Cargando todos los fragmentos…" : full.isError ? `No se pudo cargar la lista completa; se muestran los primeros ${theme.preview.length}.` : `${matches.length} ${matches.length === 1 ? "fragmento" : "fragmentos"}${query || kind !== "todos" ? " con ese filtro" : ""}`}
            </p>

            <div className="mt-6">
              {visible.length ? <FragmentList fragments={visible} /> : (
                <p className="font-body text-base rounded-2xl border-2 border-dashed border-border p-6">
                  No hay fragmentos con ese filtro en este tema. Prueba con otra palabra o búscala en <Link to={`/buscador?q=${encodeURIComponent(query)}`} className={link}>todos los episodios</Link>.
                </p>
              )}
            </div>
            {matches.length > visible.length && (
              <div className="text-center mt-8">
                <Button type="button" size="lg" onClick={() => set({ ver: String(shown + PAGE_SIZE) })} className="rounded-full border-2 border-foreground font-display font-black uppercase tracking-wider text-xs">
                  Más resultados ({matches.length - visible.length})
                </Button>
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="relacionados-titulo" className="pb-16">
          <div className="container mx-auto px-4 max-w-4xl grid gap-8 sm:grid-cols-2">
            <div>
              <h2 id="relacionados-titulo" className="font-display font-black text-xl tracking-[-0.02em]">Artículos relacionados</h2>
              <ul className="mt-3 space-y-2 font-body text-base">
                {theme.articles.map((a) => <li key={a.href}><Link to={a.href} className={link}>{a.label}</Link></li>)}
              </ul>
            </div>
            <div>
              <h2 className="font-display font-black text-xl tracking-[-0.02em]">Sigue por aquí</h2>
              <ul className="mt-3 space-y-2 font-body text-base">
                {theme.related.map((a) => <li key={a.href}><Link to={a.href} className={link}>{a.label}</Link></li>)}
              </ul>
            </div>
            <div className="sm:col-span-2">
              <h2 className="font-display font-black text-xl tracking-[-0.02em]">Otros temas de la colección</h2>
              <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-body text-base">
                {LIBRARY_THEMES.filter((t) => t.slug !== theme.slug).map((t) => <Link key={t.slug} to={bibliotecaPath(t.slug)} className={link}>{t.name}</Link>)}
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default BibliotecaTema;
