import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ArchiveLinks from "@/components/ArchiveLinks";
import { SITE } from "@/lib/seo";
import {
  PRESS_LINKS,
  PRESS_TOPICS,
  PRESS_KINDS,
  PRESS_STAGE_LABELS,
  PRESS_CIRCUITS,
  PRESS_DOMAIN_COUNT,
  PRESS_REVIEW_DATE,
  matchesPressFilter,
  pressDomain,
} from "@/data/pressCoverage";
import { Newspaper, Package, Send, Search, ExternalLink, FileText } from "lucide-react";

const TITLE = "Sala de prensa de Vacílate Esto | Cobertura en medios";
const DESCRIPTION = `Sala de prensa de Vacílate Esto: ${PRESS_LINKS.length} enlaces en ${PRESS_DOMAIN_COUNT} dominios, con notas, entrevistas, programación, emisiones, buscador y filtros por tema.`;
const URL_PAGE = `${SITE}/prensa`;

const kindCount = (id: string) => PRESS_LINKS.filter((l) => l.kind === id).length;
const PODCAST_ETERNO_COUNT = PRESS_LINKS.filter((l) => l.topic === "podcast-eterno").length;
const kindLabel = (id: string) => PRESS_KINDS.find((k) => k.id === id)?.label ?? id;
const find = (url: string) => PRESS_LINKS.find((l) => l.url === url)!;

const FIRST = {
  entrevista: find("https://eldiario.com/2024/01/25/creadores-torneo-pelotica-de-goma-vacilate-esto/"),
  produ: find(
    "https://www.produ.com/especiales/festival-de-cannes-lions-2025/noticias/venezuela-se-alza-en-cannes-con-un-leon-de-plata-para-saving-pelotica-de-goma-que-celebra-la-cultura-del-deporte-en-latam/",
  ),
  clios: find("https://clios.com/winners-gallery/details/198505"),
  televen: find("https://televen.com/vacilate-esto/"),
  elComercio: find("https://www.elcomercio.com/tendencias/redes-sociales/podcast-venezolano-record-guinness-horas-transmision/"),
  primeraHora: find("https://www.primerahora.com/noticias/ciencia-tecnologia/notas/un-podcast-de-40-horas-el-record-venezolano-en-honor-al-internet/"),
};

const ext = "underline decoration-2 underline-offset-2 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const chip = (active: boolean) =>
  `px-3 py-2 rounded-full border-2 border-foreground font-display font-black text-[11px] uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
    active ? "bg-foreground text-background" : "bg-background text-foreground hover:bg-primary/15"
  }`;

const Prensa = () => {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const topic = PRESS_TOPICS.some((t) => t.id === params.get("tema")) ? params.get("tema")! : "";
  const kind = PRESS_KINDS.some((k) => k.id === params.get("tipo")) ? params.get("tipo")! : "";

  const setParam = (key: string, value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  const visible = new Set(PRESS_LINKS.filter((l) => matchesPressFilter(l, { q, topic, kind })));
  const filtered = Boolean(q || topic || kind);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${URL_PAGE}#webpage`,
        url: URL_PAGE,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "es-VE",
        dateModified: PRESS_REVIEW_DATE,
        about: { "@id": `${SITE}/#organization` },
        mainEntity: {
          "@type": "ItemList",
          name: "Vacílate Esto en prensa y medios",
          numberOfItems: PRESS_LINKS.length,
          itemListElement: PRESS_LINKS.map((l, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: l.title,
            url: l.url,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Sala de prensa", item: URL_PAGE },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={URL_PAGE} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={URL_PAGE} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <Header />

      <main>
        {/* Cabecera */}
        <section className="py-14 sm:py-20 bg-foreground text-background border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <p className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground border-2 border-background rounded-full mb-6 rotate-[-2deg] font-display font-black text-xs uppercase tracking-widest">
              <Newspaper className="w-4 h-4" aria-hidden="true" /> Sala de prensa
            </p>
            <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl tracking-[-0.04em] leading-[0.92]">
              Vacílate Esto en <span className="italic text-primary">prensa y medios</span>
            </h1>
            <p className="font-body text-background/80 text-base sm:text-lg leading-relaxed mt-6 max-w-3xl">
              Archivo de lo que han publicado los medios sobre Vacílate Esto, ordenado por tema y con el enlace completo a
              cada fuente. Para logos, fotos y textos oficiales está el press kit; para entrevistas y acreditaciones, la
              página de cobertura.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link
                to="/press-kit"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-sm uppercase tracking-widest hover:-translate-y-0.5 transition-transform"
              >
                <Package className="w-4 h-4" aria-hidden="true" /> Press kit
              </Link>
              <Link
                to="/prensa/cobertura"
                className="inline-flex items-center gap-2 px-6 py-3 bg-background text-foreground border-2 border-background rounded-full font-display font-black text-sm uppercase tracking-widest hover:-translate-y-0.5 transition-transform"
              >
                <Send className="w-4 h-4" aria-hidden="true" /> Solicitar entrevista o cobertura
              </Link>
            </div>

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12 border-t-2 border-background/20 pt-8">
              {[
                [String(PRESS_LINKS.length), "enlaces revisados"],
                [String(PRESS_DOMAIN_COUNT), "dominios"],
                [String(kindCount("cobertura") + kindCount("entrevista")), "notas, coberturas y entrevistas"],
                [String(kindCount("republicacion")), "notas o republicaciones"],
              ].map(([n, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="font-body text-xs sm:text-sm text-background/70">{label}</dt>
                  <dd className="font-display font-black text-4xl sm:text-5xl tracking-[-0.04em] text-primary">{n}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Cómo leer el recuento */}
        <section aria-labelledby="como-leer" className="py-12 sm:py-16 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <h2 id="como-leer" className="font-display font-black text-2xl sm:text-3xl tracking-[-0.03em]">
                Cómo leer este recuento
              </h2>
              <p className="font-body text-sm sm:text-base text-foreground/85 leading-relaxed mt-4">
                Revisión de fuentes públicas al <time dateTime={PRESS_REVIEW_DATE}>19 de diciembre de 2026</time>. Los{" "}
                {PRESS_LINKS.length} enlaces no equivalen a {PRESS_LINKS.length} reportajes independientes: el recuento
                incluye versiones por idioma, programación de emisoras, emisiones de episodios y fichas de festivales; varias
                publicaciones recogen el mismo comunicado.
              </p>
              <p className="font-body text-sm sm:text-base text-foreground/85 leading-relaxed mt-3">
                Los títulos corresponden a cada fuente. Las {PODCAST_ETERNO_COUNT} referencias sobre El Podcast Eterno separan anuncios,
                resultado y una retrospectiva; cuatro son republicaciones de EFE. No equivalen a {PODCAST_ETERNO_COUNT} investigaciones
                independientes. El récord se presenta según la prensa de 2022, sin afirmar homologación Guinness ni
                vigencia actual.
              </p>
              <ul className="mt-5 grid gap-2 font-body text-sm">
                {PRESS_KINDS.map((k) => (
                  <li key={k.id} className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
                    <span>{k.label}</span>
                    <span className="font-display font-black tabular-nums">{kindCount(k.id)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-card border-4 border-foreground rounded-2xl p-6 sm:p-8 shadow-[6px_6px_0_hsl(var(--foreground))]">
              <h2 className="font-display font-black text-2xl tracking-[-0.03em]">Qué citar primero</h2>
              <dl className="mt-5 grid gap-5 font-body text-sm sm:text-base leading-relaxed">
                <div>
                  <dt className="font-display font-black text-xs uppercase tracking-widest text-primary">Historia del proyecto deportivo</dt>
                  <dd className="mt-1">
                    Entrevista de El Diario a los creadores:{" "}
                    <a href={FIRST.entrevista.url} target="_blank" rel="noopener noreferrer" className={ext}>
                      {FIRST.entrevista.title}
                    </a>
                    . Vacílate Esto llevó el juego de calle a un torneo con reglas, equipos y transmisiones:{" "}
                    <Link to="/premios#impacto-pelotica" className={ext}>ver el impacto del proyecto en premios</Link>.
                  </dd>
                </div>
                <div>
                  <dt className="font-display font-black text-xs uppercase tracking-widest text-primary">Industria publicitaria</dt>
                  <dd className="mt-1">
                    Cobertura de PRODU sobre el reconocimiento en Cannes:{" "}
                    <a href={FIRST.produ.url} target="_blank" rel="noopener noreferrer" className={ext}>
                      {FIRST.produ.title}
                    </a>
                    . Por separado, la{" "}
                    <a href={FIRST.clios.url} target="_blank" rel="noopener noreferrer" className={ext}>
                      ficha oficial de The Clios
                    </a>{" "}
                    para ese festival. El detalle está en <Link to="/premios" className={ext}>premios y reconocimientos</Link>.
                  </dd>
                </div>
                <div>
                  <dt className="font-display font-black text-xs uppercase tracking-widest text-primary">Distribución</dt>
                  <dd className="mt-1">
                    Página del programa en Televen:{" "}
                    <a href={FIRST.televen.url} target="_blank" rel="noopener noreferrer" className={ext}>
                      {FIRST.televen.title}
                    </a>
                    .
                  </dd>
                </div>
                <div>
                  <dt className="font-display font-black text-xs uppercase tracking-widest text-primary">Expediciones</dt>
                  <dd className="mt-1">
                    Conviene separar los anuncios previos del relato posterior al ascenso. Las métricas parciales de
                    prensa y el balance de la expedición completa tienen cortes distintos. La secuencia está en la{" "}
                    <Link to="/historia" className={ext}>cronología</Link>.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* El Podcast Eterno */}
        <section aria-labelledby="destacado-podcast-eterno" className="py-12 sm:py-16 bg-primary border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="font-display font-black text-xs uppercase tracking-widest text-primary-foreground/70">{PODCAST_ETERNO_COUNT} de los {PRESS_LINKS.length} enlaces</p>
              <h2 id="destacado-podcast-eterno" className="font-display font-black text-3xl sm:text-5xl tracking-[-0.04em] text-primary-foreground mt-2">
                El Podcast Eterno
              </h2>
              <p className="font-body text-base sm:text-lg text-primary-foreground/90 leading-relaxed mt-4">
                Juan Carlos Martínez y Jhon Da Silva transmitieron durante <strong>40 horas, 16 minutos y 22 segundos</strong> en julio de 2022, dedicando la hazaña a la historia de internet. La prensa de ese año la contó como el récord del podcast más largo del mundo.
              </p>
              <p className="font-body text-sm text-primary-foreground/80 leading-relaxed mt-3">
                EFE señaló que los protagonistas iban a solicitar la certificación. El archivo distingue anuncios y resultado, y no afirma homologación Guinness ni vigencia actual.
              </p>
            </div>
            <div className="bg-background text-foreground border-4 border-foreground rounded-2xl p-6 shadow-[6px_6px_0_hsl(var(--foreground))]">
              <h3 className="font-display font-black text-xl tracking-[-0.03em]">Cobertura internacional de EFE</h3>
              <ul className="mt-4 grid gap-3 font-body text-sm sm:text-base">
                <li>
                  <a href={FIRST.elComercio.url} target="_blank" rel="noopener noreferrer" className={ext}>
                    El Comercio · «{FIRST.elComercio.title}»
                  </a>
                </li>
                <li>
                  <a href={FIRST.primeraHora.url} target="_blank" rel="noopener noreferrer" className={ext}>
                    Primera Hora · «{FIRST.primeraHora.title}»
                  </a>
                </li>
              </ul>
              <Link
                to="/prensa?tema=podcast-eterno"
                className="mt-6 inline-flex items-center gap-2 px-5 py-3 bg-foreground text-background border-2 border-foreground rounded-full font-display font-black text-xs uppercase tracking-widest hover:-translate-y-0.5 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Search className="w-4 h-4" aria-hidden="true" /> Filtrar las {PODCAST_ETERNO_COUNT} referencias
              </Link>
            </div>
          </div>
        </section>

        {/* Radio y televisión */}
        <section id="radio-television" aria-labelledby="titulo-radio-television" className="py-12 sm:py-16 bg-muted/30 border-b-4 border-foreground scroll-mt-24">
          <div className="container mx-auto px-4 max-w-5xl">
            <p className="font-display font-black text-xs uppercase tracking-widest text-primary">Programación, notas, entrevistas y emisiones</p>
            <h2 id="titulo-radio-television" className="font-display font-black text-3xl sm:text-5xl tracking-[-0.04em] mt-2">
              Radio y televisión
            </h2>
            <p className="font-body text-base sm:text-lg text-foreground/85 leading-relaxed mt-4 max-w-3xl">
              Enlaces directos agrupados por circuito. Las emisiones de episodios pertenecen al canal oficial Televen Tv de YouTube y no se presentan como prensa independiente; las crónicas sobre FM Center e IVC mantienen la autoría de El Diario.
            </p>
            <div className="grid gap-6 lg:grid-cols-2 mt-8">
              {PRESS_CIRCUITS.map((circuit) => {
                const links = PRESS_LINKS.filter((l) => l.circuit === circuit.id);
                return (
                  <article key={circuit.id} className="bg-background border-2 border-foreground rounded-2xl p-5 sm:p-6 shadow-[5px_5px_0_hsl(var(--foreground))]">
                    <h3 className="font-display font-black text-xl sm:text-2xl tracking-[-0.03em] flex items-baseline justify-between gap-3">
                      {circuit.label}
                      <span className="font-body font-normal text-sm text-muted-foreground tabular-nums">{links.length} enlaces</span>
                    </h3>
                    <p className="font-body text-sm text-foreground/75 leading-relaxed mt-3">{circuit.description}</p>
                    <ul className="mt-5 divide-y divide-border">
                      {links.map((l) => (
                        <li key={l.url} className="py-3 first:pt-0 last:pb-0">
                          <a
                            href={l.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-body text-sm sm:text-base font-semibold leading-snug underline decoration-primary decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm break-words"
                          >
                            {l.title}
                            <ExternalLink className="inline w-3.5 h-3.5 ml-1.5 align-baseline" aria-hidden="true" />
                            <span className="sr-only"> (pestaña nueva)</span>
                          </a>
                          <p className="font-body text-xs text-muted-foreground mt-1.5">
                            {kindLabel(l.kind)}{l.context ? ` · ${l.context}` : ""}{l.broadcasters ? ` · transmisiones: ${l.broadcasters.join(" e ")}` : ""}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Archivo */}
        <section aria-labelledby="archivo" className="py-12 sm:py-16">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="archivo" className="font-display font-black text-3xl sm:text-5xl tracking-[-0.04em] leading-[0.95]">
              Archivo de cobertura
            </h2>

            <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8 grid gap-5">
              <div>
                <label htmlFor="buscar-prensa" className="block font-display font-black text-xs uppercase tracking-widest mb-2">
                  Buscar por título, medio o enlace
                </label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="buscar-prensa"
                    type="search"
                    value={q}
                    onChange={(e) => setParam("q", e.target.value)}
                    placeholder="Ej: Roraima, PRODU, eldiario.com"
                    autoComplete="off"
                    className="w-full pl-11 pr-4 py-3 bg-background border-2 border-foreground rounded-xl font-body text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <fieldset>
                <legend className="font-display font-black text-xs uppercase tracking-widest mb-2">Tema</legend>
                <div className="flex flex-wrap gap-2">
                  <button type="button" aria-pressed={!topic} onClick={() => setParam("tema", "")} className={chip(!topic)}>
                    Todos · {PRESS_LINKS.length}
                  </button>
                  {PRESS_TOPICS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={topic === t.id}
                      onClick={() => setParam("tema", topic === t.id ? "" : t.id)}
                      className={chip(topic === t.id)}
                    >
                      {t.label} · {PRESS_LINKS.filter((l) => l.topic === t.id).length}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0 w-full sm:w-auto">
                  <label htmlFor="tipo-prensa" className="block font-display font-black text-xs uppercase tracking-widest mb-2">
                    Tipo de enlace
                  </label>
                  <select
                    id="tipo-prensa"
                    value={kind}
                    onChange={(e) => setParam("tipo", e.target.value)}
                    className="w-full sm:w-auto max-w-full px-4 py-3 bg-background border-2 border-foreground rounded-xl font-body text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">Todos los tipos</option>
                    {PRESS_KINDS.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.label} ({kindCount(k.id)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-4">
                  <p role="status" aria-live="polite" className="font-display font-black text-sm" data-testid="contador-prensa">
                    Mostrando {visible.size} de {PRESS_LINKS.length} enlaces
                  </p>
                  {filtered && (
                    <button
                      type="button"
                      onClick={() => setParams({}, { replace: true, preventScrollReset: true })}
                      className="font-body text-sm underline underline-offset-2 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                    >
                      Quitar filtros
                    </button>
                  )}
                </div>
              </div>
            </form>

            {visible.size === 0 && (
              <p className="mt-10 font-body text-base text-muted-foreground border-2 border-dashed border-foreground/40 rounded-2xl p-6">
                Ningún enlace coincide con esa búsqueda. Prueba con otro término o quita los filtros.
              </p>
            )}

            {/* Los 75 enlaces están siempre en el HTML; los filtros solo ocultan. */}
            <div className="mt-10 grid gap-12">
              {PRESS_TOPICS.map((t) => {
                const links = PRESS_LINKS.filter((l) => l.topic === t.id);
                const shown = links.filter((l) => visible.has(l)).length;
                return (
                  <section key={t.id} aria-labelledby={`tema-${t.id}`} hidden={shown === 0}>
                    <h3
                      id={`tema-${t.id}`}
                      className="font-display font-black text-xl sm:text-2xl tracking-[-0.03em] border-b-4 border-foreground pb-3 flex items-baseline justify-between gap-4"
                    >
                      {t.label}
                      <span className="font-body font-normal text-sm text-muted-foreground tabular-nums">
                        {filtered ? `${shown} de ${links.length}` : links.length}
                      </span>
                    </h3>
                    <ul className="divide-y divide-border">
                      {links.map((l) => (
                        <li key={l.url} hidden={!visible.has(l)} className="py-4">
                          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display font-black text-[11px] uppercase tracking-wider">
                            <span>{l.channel ? `${l.channel} · ${l.outlet}` : l.outlet}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full border ${
                                l.kind === "cobertura" || l.kind === "entrevista"
                                  ? "border-foreground bg-foreground text-background"
                                  : "border-foreground/50 text-foreground/80"
                              }`}
                            >
                              {kindLabel(l.kind)}
                            </span>
                            {l.stage && (
                              <span className="px-2 py-0.5 rounded-full border border-foreground/50 text-foreground/80">
                                {PRESS_STAGE_LABELS[l.stage]}
                              </span>
                            )}
                            {l.syndication === "EFE" && (
                              <span className="px-2 py-0.5 rounded-full border-2 border-primary text-foreground">
                                Republicación de EFE
                              </span>
                            )}
                            {l.broadcasters && (
                              <span className="px-2 py-0.5 rounded-full border border-foreground/50 text-foreground/80">
                                Transmisiones: {l.broadcasters.join(" e ")}
                              </span>
                            )}
                          </p>
                          <a
                            href={l.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline font-body text-base sm:text-lg font-semibold leading-snug text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm break-words"
                          >
                            {l.title}
                            <ExternalLink className="inline w-3.5 h-3.5 ml-1.5 align-baseline" aria-hidden="true" />
                            <span className="sr-only"> (abre en {pressDomain(l.url)}, pestaña nueva)</span>
                          </a>
                          {l.context && <p className="font-body text-xs text-muted-foreground mt-1.5">{l.context}</p>}
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>

            <p className="mt-12 font-body text-sm text-muted-foreground leading-relaxed max-w-3xl">
              Fuera del recuento: se excluyeron los sitios propios, perfiles sociales y agregadores de episodios. La
              búsqueda pública no cubre archivos privados, impresos sin digitalizar ni todo el material audiovisual.
            </p>
          </div>
        </section>

        {/* Notas propias */}
        <section aria-labelledby="notas-propias" className="py-12 sm:py-16 bg-foreground text-background">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="notas-propias" className="font-display font-black text-2xl sm:text-3xl tracking-[-0.03em]">
              Notas de prensa de Vacílate Esto
            </h2>
            <p className="font-body text-sm text-background/70 mt-2">Material propio, aparte del recuento de medios.</p>
            <ul className="grid gap-4 sm:grid-cols-2 mt-6">
              {[
                { to: "/prensa/pico-bolivar", t: "Podcast en la Cumbre · Pico Bolívar 2026" },
                { to: "/prensa/fiap-2026", t: "Finalistas FIAP 2026" },
              ].map((n) => (
                <li key={n.to}>
                  <Link
                    to={n.to}
                    className="flex items-center gap-3 border-2 border-background/40 rounded-2xl p-5 font-display font-black hover:border-primary hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <FileText className="w-5 h-5 shrink-0" aria-hidden="true" /> {n.t}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <ArchiveLinks current="/prensa" />
      </main>

      <Footer />
    </div>
  );
};

export default Prensa;
