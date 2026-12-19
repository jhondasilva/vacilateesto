import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Download, ExternalLink, Microscope } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { SITE } from "@/lib/seo";
import {
  EDITION_02_TITLE, EDITION_02_DESCRIPTION, EDITION_02_ROWS, EDITION_02_METRICS as metrics,
  EDITION_02_CSV_PATH, EDITION_02_COLUMNS, DISCOVERY_DIRECTORIES, OBSERVATORY_CUTOFF,
  formatObservatoryNumber as number, matchesEdition02,
} from "@/data/observatorioEdicion02";

const URL_PAGE = `${SITE}/observatorio`;
const TITLE = `${EDITION_02_TITLE} | Observatorio · Edición 02`;
const link = "underline decoration-2 underline-offset-4 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const heading = "font-display font-black text-3xl sm:text-4xl tracking-[-0.035em] leading-tight";
const body = "font-body text-base sm:text-lg leading-relaxed text-foreground/85";
const download = "inline-flex items-center justify-center gap-2 px-5 py-3 bg-primary text-primary-foreground border-2 border-foreground rounded-full font-display font-black text-xs uppercase tracking-widest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

const Observatorio = () => {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const filtered = EDITION_02_ROWS.filter((row) => matchesEdition02(row, query));
  const filteredTotal = filtered.reduce((sum, row) => sum + row.episodes, 0);
  const bands = [
    { label: "Menos de 50 episodios", count: metrics.under50 },
    { label: "De 50 a 99 episodios", count: metrics.from50to99 },
    { label: "100 episodios o más", count: metrics.atLeast100 },
  ];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [{
      "@type": "Dataset", "@id": `${URL_PAGE}#dataset`, name: `${EDITION_02_TITLE} — Observatorio del Podcast Venezolano 2026–2027, edición 02`,
      description: EDITION_02_DESCRIPTION, url: URL_PAGE, inLanguage: "es-VE",
      datePublished: OBSERVATORY_CUTOFF, dateModified: OBSERVATORY_CUTOFF, isAccessibleForFree: true,
      creator: { "@id": `${SITE}/#organization` }, publisher: { "@id": `${SITE}/#organization` },
      measurementTechnique: "Muestra exploratoria: nueve fichas de la edición 01 y 41 descubiertas mediante directorios de Feedspot, con cifras de Apple Podcasts aportadas por el editor; distintas tiendas regionales y fechas de rastreo.",
      variableMeasured: EDITION_02_COLUMNS.map((name) => ({ "@type": "PropertyValue", name })),
      citation: [...DISCOVERY_DIRECTORIES, ...EDITION_02_ROWS.map((row) => row.appleUrl)],
      distribution: { "@type": "DataDownload", name: "Edición 02 — 50 fichas en CSV UTF-8", contentUrl: `${SITE}${EDITION_02_CSV_PATH}`, encodingFormat: "text/csv; charset=utf-8" },
    }, {
      "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Observatorio · Edición 02", item: URL_PAGE },
      ],
    }],
  };
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <html lang="es-VE" /><title>{TITLE}</title>
        <meta name="description" content={EDITION_02_DESCRIPTION} /><link rel="canonical" href={URL_PAGE} />
        <meta property="og:type" content="website" /><meta property="og:title" content={TITLE} />
        <meta property="og:description" content={EDITION_02_DESCRIPTION} /><meta property="og:url" content={URL_PAGE} />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={EDITION_02_DESCRIPTION} />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <Header />
      <main>
        <section className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-14 sm:pt-32 sm:pb-20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex flex-wrap items-center gap-3 mb-7">
              <p className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-xs uppercase tracking-widest">
                <Microscope className="w-4 h-4" aria-hidden="true" /> Observatorio · Edición 02
              </p>
              <p className="font-display font-bold text-xs uppercase tracking-widest text-background/70">Corte: <time dateTime={OBSERVATORY_CUTOFF}>19 de diciembre de 2026</time></p>
            </div>
            <p className="font-display font-bold text-sm text-primary uppercase tracking-[0.16em] mb-4">Observatorio del Podcast Venezolano 2026–2027</p>
            <h1 className="font-display font-black text-4xl sm:text-6xl lg:text-7xl tracking-[-0.045em] leading-[0.98] max-w-5xl">50 podcasts vinculados <span className="italic text-primary">a Venezuela</span></h1>
            <p className="font-body text-background/80 text-base sm:text-xl leading-relaxed mt-6 max-w-3xl">Una publicación original y gratuita de Vacílate Esto sobre el archivo visible en Apple Podcasts. La selección incluye producciones locales, diáspora y podcasts sobre Venezuela en distintos idiomas; no es un censo ni un ranking de audiencia.</p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 mt-8 items-start">
              <a href={EDITION_02_CSV_PATH} download className={`${download} border-background`}><Download className="w-4 h-4" aria-hidden="true" /> Descargar CSV · Edición 02</a>
              <a href="#datos" className={`${link} font-display font-bold py-3`}>Consultar las 50 fichas</a>
              <Link to="/observatorio/edicion-01" className={`${link} font-display font-bold py-3`}>Leer edición 01 completa</Link>
            </div>
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-12 border-t-2 border-background/20 pt-8">
              {[[number(metrics.total), "episodios acumulados"], [String(metrics.count), "fichas en la muestra"], [String(metrics.median), "mediana de episodios"], [String(metrics.through2026), "períodos incluyen 2026"]].map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse"><dt className="font-body text-xs sm:text-sm text-background/70 mt-1">{label}</dt><dd className="font-display font-black text-4xl sm:text-5xl tracking-[-0.05em] text-primary tabular-nums">{value}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="lectura" className="py-14 sm:py-20 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Lectura editorial</p>
            <h2 id="lectura" className={heading}>Un archivo amplio, con catálogos de tamaños muy distintos</h2>
            <div className={`${body} mt-6 space-y-4`}>
              <p>Las 50 fichas reúnen <strong>{number(metrics.total)} episodios</strong>. La mediana de <strong>{metrics.median}</strong> es el punto medio entre los dos valores centrales, 63 y 75, al ordenar los catálogos por tamaño. El acumulado describe el archivo de esta selección, no la demanda de sus contenidos.</p>
              <p><strong>20 catálogos tienen menos de 50 episodios</strong>, 9 tienen de 50 a 99 y 21 reúnen 100 o más. Conviven archivos breves y extensos: un catálogo corto puede responder a muchas situaciones que esta muestra no permite identificar. No equivale a menor calidad, falta de continuidad ni poca audiencia.</p>
              <p><strong>43 períodos visibles incluyen 2026</strong>. Esto describe los años mostrados en las fichas; no acredita actividad actual ni publicación regular. Tampoco los siete períodos que no incluyen 2026 prueban una cancelación.</p>
              <p>La diversidad de vínculos con Venezuela amplía la lectura más allá de un único territorio o idioma. Esta selección incluye producciones locales, diáspora y podcasts sobre el país, sin asignar nacionalidad, idioma o sede a cada ficha a partir de su nombre o tienda regional.</p>
            </div>
            <aside className="mt-8 p-5 sm:p-6 border-2 border-foreground bg-primary/10 rounded-2xl">
              <h3 className="font-display font-black text-xl">La muestra cambió; no es una serie de crecimiento</h3>
              <p className="font-body leading-relaxed mt-3">Esta edición conserva las nueve fichas iniciales y suma otras 41. Las diferencias con la edición 01 se deben a la ampliación de la muestra: no permiten calcular crecimiento del ecosistema, de los programas ni de sus audiencias.</p>
              <Link to="/observatorio/edicion-01" className={`${link} inline-flex items-center gap-2 font-display font-bold mt-4`}>Consultar la edición 01 y su CSV original <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
            </aside>
          </div>
        </section>

        <section aria-labelledby="visualizacion" className="py-14 sm:py-20 bg-muted/30 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Distribución del archivo</p>
            <h2 id="visualizacion" className={heading}>¿Cuántas fichas hay en cada tramo?</h2>
            <p className={`${body} mt-4`}>La longitud de cada barra representa fichas, no episodios ni oyentes. La escala es la muestra completa de 50; el filtro de la tabla no altera esta visualización.</p>
            <figure className="mt-8 bg-card border-2 border-foreground rounded-2xl p-5 sm:p-7">
              <ul className="space-y-6">{bands.map((band) => (
                <li key={band.label}><div className="flex justify-between gap-4 font-display font-bold mb-2"><span>{band.label}</span><span className="text-primary tabular-nums whitespace-nowrap">{band.count} fichas · {band.count * 2} %</span></div><div className="h-4 bg-muted rounded-full overflow-hidden" aria-hidden="true"><div className="h-full bg-primary rounded-full" style={{ width: `${band.count * 2}%` }} /></div></li>
              ))}</ul>
              <figcaption className="font-body text-sm text-muted-foreground leading-relaxed mt-7 pt-5 border-t border-border">Fuente: 50 fichas individuales de Apple Podcasts enlazadas abajo. Corte editorial: 19 de diciembre de 2026. Los tramos son excluyentes y suman la muestra completa.</figcaption>
            </figure>
          </div>
        </section>

        <section id="datos" aria-labelledby="tabla-titulo" className="py-14 sm:py-20 border-b-4 border-foreground scroll-mt-24">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
              <div><p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Datos de la edición 02</p><h2 id="tabla-titulo" className={heading}>50 fichas en orden alfabético</h2><p className={`${body} mt-4 max-w-3xl`}>Los nombres, cifras, años visibles y enlaces reproducen los datos aportados por el editor. El CSV contiene siempre las 50 fichas, independientemente del filtro.</p></div>
              <a href={EDITION_02_CSV_PATH} download className={`${download} shrink-0`}><Download className="w-4 h-4" aria-hidden="true" /> Descargar datos CSV</a>
            </div>
            <div className="max-w-xl mb-6">
              <label htmlFor="podcast-filter" className="font-display font-bold block mb-2">Filtrar por nombre del programa</label>
              <Input id="podcast-filter" type="search" value={query} onChange={(event) => {
                const value = event.target.value;
                setParams((previous) => { const next = new URLSearchParams(previous); if (value) next.set("q", value); else next.delete("q"); return next; }, { replace: true });
              }} placeholder="Escribe un nombre, con o sin tildes" aria-describedby="filter-status" className="border-2 border-foreground rounded-xl" />
              <p id="filter-status" role="status" className="font-body text-sm text-muted-foreground mt-3">{filtered.length} de 50 fichas · {number(filteredTotal)} episodios en la selección visible.</p>
            </div>
            <div role="region" aria-label="Tabla de 50 fichas; desplazamiento horizontal en pantallas pequeñas" tabIndex={0} className="relative overflow-x-auto border-2 border-foreground rounded-2xl bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <table className="w-full min-w-[660px] border-collapse font-body text-sm text-left">
                <caption className="text-left p-4 sm:p-5 text-muted-foreground leading-relaxed">Observatorio del Podcast Venezolano 2026–2027, edición 02. Corte: 19 de diciembre de 2026. Orden alfabético; {filtered.length} fichas visibles de 50.</caption>
                <thead className="bg-foreground text-background"><tr>{["Programa", "Años visibles", "Episodios", "Fuente Apple Podcasts"].map((name) => <th key={name} scope="col" className={`px-4 py-4 font-display text-xs uppercase tracking-wider ${name === "Episodios" ? "text-right" : ""}`}>{name}</th>)}</tr></thead>
                <tbody>{EDITION_02_ROWS.map((row) => <tr key={row.id} hidden={!matchesEdition02(row, query)} className="border-t border-border align-top"><th scope="row" className="px-4 py-4 font-display font-bold leading-relaxed max-w-sm">{row.program}</th><td className="px-4 py-4 whitespace-nowrap">{row.visibleYears}</td><td className="px-4 py-4 text-right font-display font-black text-primary tabular-nums">{number(row.episodes)}</td><td className="px-4 py-4"><a href={row.appleUrl} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1.5`}>Ver ficha <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /><span className="sr-only"> de {row.program} en Apple Podcasts (pestaña nueva)</span></a></td></tr>)}</tbody>
                <tfoot><tr className="border-t-2 border-foreground bg-muted/40"><th scope="row" className="px-4 py-4 font-display font-black">{query ? "Total de la selección visible" : "Total de la muestra"}</th><td className="px-4 py-4">{filtered.length} fichas</td><td className="px-4 py-4 text-right font-display font-black text-primary tabular-nums">{number(filteredTotal)}</td><td className="px-4 py-4 text-muted-foreground">Episodios visibles en Apple Podcasts</td></tr></tfoot>
              </table>
            </div>
            {filtered.length === 0 && <p className="font-body mt-4">No hay programas que coincidan. Borra el filtro para consultar las 50 fichas.</p>}
          </div>
        </section>

        <section aria-labelledby="interpretar" className="py-14 sm:py-20 bg-foreground text-background border-b-4 border-background">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="interpretar" className={heading}>Qué pueden leer periodistas y marcas</h2>
            <div className="grid md:grid-cols-3 gap-5 mt-8">{[
              ["Archivo, no audiencia", "Una ficha con 807 episodios y otra con 3 tienen catálogos de distinto tamaño. La diferencia no demuestra escuchas, comunidad, calidad ni impacto."],
              ["Período, no regularidad", "Que el período incluya 2026 no prueba una entrega semanal ni actividad actual. Los años visibles tampoco son fechas de fundación o cancelación."],
              ["Contexto, no inversión", "La tabla puede ayudar a localizar fuentes y archivos para una nota o explorar contenidos para una marca. Para decidir una pauta hacen falta datos de audiencia y condiciones comerciales que aquí no se miden."],
            ].map(([title, text]) => <article key={title} className="border-2 border-background/30 rounded-2xl p-5"><h3 className="font-display font-black text-xl text-primary">{title}</h3><p className="font-body text-background/80 leading-relaxed mt-3">{text}</p></article>)}</div>
            <p className="font-body text-background/80 leading-relaxed mt-8">Las tiendas regionales se conservan en los enlaces y no determinan dónde se produce un programa. No se comparan valoraciones ni se infieren oyentes, patrocinantes o datos de producción.</p>
          </div>
        </section>

        <section id="metodologia" aria-labelledby="metodo" className="py-14 sm:py-20 border-b-4 border-foreground scroll-mt-24">
          <div className="container mx-auto px-4 max-w-5xl">
            <p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Método exploratorio y replicable</p><h2 id="metodo" className={heading}>Primera muestra, descubrimiento y registro de fichas</h2>
            <ol className="grid md:grid-cols-2 gap-5 mt-8">{[
              ["1. Partir del archivo", "Conservar las nueve fichas de la edición 01 y ampliar la selección con 41 fichas adicionales. El propio editor, Vacílate Esto, forma parte de la muestra."],
              ["2. Descubrir", "Usar los directorios de Feedspot sobre Venezuela en español, Venezuela y Caracas para explorar programas vinculados al país. El directorio sirve para descubrimiento, no como fuente de las cifras."],
              ["3. Comprobar y registrar", "En cada ficha de Apple Podcasts, registrar nombre, años visibles, número exacto de episodios y URL. Se conservan distintas tiendas regionales. Esta publicación utiliza los datos aportados por el editor, sin una nueva consulta externa."],
              ["4. Calcular y limitar", "Identificar fichas por su ID de Apple, ordenar la tabla alfabéticamente, sumar episodios, obtener la mediana y contar tramos excluyentes y períodos que incluyen 2026. No extrapolar al ecosistema completo."],
            ].map(([title, text]) => <li key={title} className="list-none bg-muted/30 border-2 border-foreground rounded-2xl p-5"><h3 className="font-display font-black text-lg text-primary">{title}</h3><p className="font-body text-foreground/80 leading-relaxed mt-3">{text}</p></li>)}</ol>
            <h3 className="font-display font-black text-xl mt-8">Directorios de descubrimiento aportados</h3>
            <ul className="space-y-3 mt-4 font-body">{DISCOVERY_DIRECTORIES.map((url) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className={`${link} break-all`}>{url}<span className="sr-only"> (pestaña nueva)</span></a></li>)}</ul>
            <div className={`${body} mt-8 space-y-4`}>
              <p><strong>Corte editorial: 19 de diciembre de 2026.</strong> Las fechas de rastreo pueden variar entre fuentes. Los catálogos cambian, las tiendas pueden mostrar diferencias y una consulta posterior puede ofrecer otras cifras. No se afirma que todas las fichas se hayan consultado simultáneamente.</p>
              <p>No se completan categorías o frecuencias que no fueron aportadas para las 41 fichas nuevas. La edición 02 publica cuatro campos comunes; las categorías y frecuencias iniciales siguen disponibles en la edición 01. Se omite la fecha relativa de última entrega.</p>
              <p>Vacílate Esto fue creado en Caracas en 2020. Su ficha Apple muestra 193 episodios y años visibles 2023–2026: el período del feed no sustituye la fecha de fundación. <Link to="/historia" className={link}>Consultar la historia documentada.</Link></p>
            </div>
          </div>
        </section>
        <section aria-labelledby="citar" className="py-14 sm:py-20">
          <div className="container mx-auto px-4 max-w-5xl"><p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Cómo citar</p><h2 id="citar" className={heading}>Indicar siempre la edición y el corte</h2>
            <blockquote className="mt-6 border-l-4 border-primary pl-5 font-body text-base sm:text-lg leading-relaxed">Vacílate Esto (2026). <cite>50 podcasts vinculados a Venezuela.</cite> Observatorio del Podcast Venezolano 2026–2027, edición 02. Corte: 19 de diciembre de 2026. <a href={URL_PAGE} className={`${link} break-all`}>{URL_PAGE}</a></blockquote>
            <nav aria-label="Ediciones del Observatorio" className="mt-8 flex flex-col sm:flex-row gap-5 items-start"><a href={EDITION_02_CSV_PATH} download className={download}><Download className="w-4 h-4" aria-hidden="true" /> Descargar CSV UTF-8</a><Link to="/observatorio/edicion-01" className={`${link} font-display font-bold py-3`}>Edición 01: ¿Cuánto archivo tienen los podcasts venezolanos?</Link></nav>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
export default Observatorio;
