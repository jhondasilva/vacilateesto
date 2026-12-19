import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, Database, Download, ExternalLink, History, Microscope } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/seo";
import {
  OBSERVATORY_CSV_COLUMNS,
  OBSERVATORY_CSV_PATH,
  OBSERVATORY_CUTOFF,
  OBSERVATORY_ROWS,
  OBSERVATORY_TOTAL_EPISODES,
  OBSERVATORY_MEDIAN_EPISODES,
  OBSERVATORY_MIN_EPISODES,
  OBSERVATORY_MAX_EPISODES,
  OBSERVATORY_THROUGH_2026,
  OBSERVATORY_WEEKLY,
  OBSERVATORY_COMEDY_EPISODES,
  OBSERVATORY_TOP_TWO_EPISODES,
  formatObservatoryNumber,
  observatoryPercentage,
} from "@/data/observatorioPodcast";

const TITLE = "Observatorio del Podcast Venezolano 2026–2027 | Edición 01";
const DESCRIPTION =
  "¿Cuánto archivo tienen los podcasts venezolanos? Nueve fichas de Apple Podcasts, 2.541 episodios, metodología replicable y CSV descargable. Corte: 19 de diciembre de 2026.";
const URL_PAGE = `${SITE}/observatorio/edicion-01`;
const CSV_URL = `${SITE}${OBSERVATORY_CSV_PATH}`;

const link =
  "underline decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const sectionTitle = "font-display font-black text-3xl sm:text-4xl tracking-[-0.035em] leading-tight";
const body = "font-body text-base sm:text-lg text-foreground/85 leading-relaxed";

const ObservatorioEdicion01 = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Dataset",
        "@id": `${URL_PAGE}#dataset`,
        name: "Observatorio del Podcast Venezolano 2026–2027, edición 01: ¿Cuánto archivo tienen los podcasts venezolanos?",
        alternateName: "Observatorio del Podcast Venezolano 2026–2027",
        description: DESCRIPTION,
        url: URL_PAGE,
        inLanguage: "es-VE",
        datePublished: OBSERVATORY_CUTOFF,
        dateModified: OBSERVATORY_CUTOFF,
        isAccessibleForFree: true,
        creator: { "@id": `${SITE}/#organization` },
        publisher: { "@id": `${SITE}/#organization` },
        measurementTechnique:
          "Transcripción editorial de nueve fichas públicas de Apple Podcasts en una muestra intencional, con corte al 19 de diciembre de 2026.",
        variableMeasured: OBSERVATORY_CSV_COLUMNS.map((name) => ({
          "@type": "PropertyValue",
          name,
        })),
        citation: OBSERVATORY_ROWS.map((row) => row.appleUrl),
        distribution: {
          "@type": "DataDownload",
          name: "Dataset de la edición 01 en CSV UTF-8",
          contentUrl: CSV_URL,
          encodingFormat: "text/csv; charset=utf-8",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Observatorio", item: URL_PAGE },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <html lang="es-VE" />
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
        <nav aria-label="Ediciones del Observatorio" className="pt-24 px-4 container mx-auto">
          <Link to="/observatorio" className={link}>Consultar edición 02: 50 podcasts vinculados a Venezuela</Link>
        </nav>
        <section className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-14 sm:pt-32 sm:pb-20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex flex-wrap items-center gap-3 mb-7">
              <p className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-xs uppercase tracking-widest">
                <Microscope className="w-4 h-4" aria-hidden="true" /> Observatorio · Edición 01
              </p>
              <p className="font-display font-bold text-xs uppercase tracking-widest text-background/70">
                Corte: <time dateTime={OBSERVATORY_CUTOFF}>19 de diciembre de 2026</time>
              </p>
            </div>
            <p className="font-display font-bold text-sm sm:text-base text-primary uppercase tracking-[0.16em] mb-4">
              Observatorio del Podcast Venezolano 2026–2027
            </p>
            <h1 className="font-display font-black text-4xl sm:text-6xl lg:text-7xl tracking-[-0.045em] leading-[0.98] max-w-5xl">
              ¿Cuánto archivo tienen los <span className="italic text-primary">podcasts venezolanos?</span>
            </h1>
            <p className="font-body text-background/80 text-base sm:text-xl leading-relaxed mt-6 max-w-3xl">
              Una lectura original y gratuita de Vacílate Esto sobre el catálogo visible en nueve fichas de Apple Podcasts:
              cuántos episodios reúnen, qué años abarcan y cómo se concentra ese archivo.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mt-8">
              <a
                href={OBSERVATORY_CSV_PATH}
                download="observatorio-podcast-venezolano-2026-2027-edicion-01.csv"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-sm uppercase tracking-widest hover:-translate-y-0.5 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
              >
                <Download className="w-4 h-4" aria-hidden="true" /> Descargar CSV · UTF-8
              </a>
              <a
                href="#metodologia"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-background text-foreground border-2 border-background rounded-full font-display font-black text-sm uppercase tracking-widest hover:-translate-y-0.5 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Database className="w-4 h-4" aria-hidden="true" /> Ver método y datos
              </a>
            </div>

            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-12 border-t-2 border-background/20 pt-8">
              {[
                [formatObservatoryNumber(OBSERVATORY_TOTAL_EPISODES), "episodios acumulados"],
                [String(OBSERVATORY_ROWS.length), "fichas en la muestra"],
                [formatObservatoryNumber(OBSERVATORY_MEDIAN_EPISODES), "mediana de episodios"],
                [`${OBSERVATORY_MIN_EPISODES}–${OBSERVATORY_MAX_EPISODES}`, "rango de episodios"],
              ].map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="font-body text-xs sm:text-sm text-background/70 mt-1">{label}</dt>
                  <dd className="font-display font-black text-4xl sm:text-5xl tracking-[-0.05em] text-primary tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="lectura" className="py-14 sm:py-20 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Lectura editorial</p>
            <h2 id="lectura" className={sectionTitle}>
              Mucho archivo acumulado, concentrado en pocas fichas
            </h2>
            <div className={`${body} mt-6 space-y-4`}>
              <p>
                Las nueve fichas suman <strong>{formatObservatoryNumber(OBSERVATORY_TOTAL_EPISODES)} episodios</strong>. La mediana es{" "}
                <strong>{OBSERVATORY_MEDIAN_EPISODES}</strong>: cuatro programas quedan por debajo de esa cifra y cuatro por encima. El
                rango va de {OBSERVATORY_MIN_EPISODES} a {formatObservatoryNumber(OBSERVATORY_MAX_EPISODES)} episodios, una diferencia que
                describe el tamaño del catálogo visible, no su alcance.
              </p>
              <p>
                Cuatro fichas de comedia reúnen <strong>{formatObservatoryNumber(OBSERVATORY_COMEDY_EPISODES)} episodios</strong>: 749 de
                Escuela de Nada, 334 de El Cuartico, 52 de Por Eso Estamos Como Estamos y 515 de Ni Me Ladilles. Representan el{" "}
                <strong>{observatoryPercentage(OBSERVATORY_COMEDY_EPISODES)}</strong> del total de esta muestra. Es concentración de archivo,
                no de oyentes.
              </p>
              <p>
                Las dos fichas con más episodios, Escuela de Nada y Ni Me Ladilles, suman{" "}
                <strong>{formatObservatoryNumber(OBSERVATORY_TOP_TWO_EPISODES)}</strong>, el{" "}
                <strong>{observatoryPercentage(OBSERVATORY_TOP_TWO_EPISODES)}</strong> del acumulado. Las otras siete fichas reparten el
                resto: cualquier lectura del total debe reconocer ese peso para no confundir el volumen de dos catálogos con el comportamiento
                de toda la muestra.
              </p>
            </div>

            <dl className="grid sm:grid-cols-3 gap-4 mt-10">
              {[
                [observatoryPercentage(OBSERVATORY_COMEDY_EPISODES), "del archivo está en cuatro fichas de comedia"],
                [observatoryPercentage(OBSERVATORY_TOP_TWO_EPISODES), "está en las dos fichas de mayor catálogo"],
                [`${OBSERVATORY_THROUGH_2026} de ${OBSERVATORY_ROWS.length}`, "fichas indican años visibles hasta 2026"],
              ].map(([value, label]) => (
                <div key={label} className="bg-muted/40 border-2 border-foreground rounded-2xl p-5 flex flex-col-reverse">
                  <dt className="font-body text-sm text-muted-foreground leading-relaxed mt-2">{label}</dt>
                  <dd className="font-display font-black text-4xl text-primary tracking-[-0.04em]">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="font-body text-sm text-muted-foreground leading-relaxed mt-4">
              {OBSERVATORY_THROUGH_2026} fichas muestran 2026 como año final visible y {OBSERVATORY_WEEKLY} declaran frecuencia semanal.
              Ninguno de esos campos comprueba por sí solo una cadencia de publicación actual.
            </p>
          </div>
        </section>

        <section aria-labelledby="visualizacion" className="py-14 sm:py-20 bg-muted/30 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Episodios por ficha</p>
            <h2 id="visualizacion" className={sectionTitle}>
              El catálogo visible, sin convertirlo en ranking
            </h2>
            <p className={`${body} mt-4 max-w-3xl`}>
              Cada barra toma como referencia los 749 episodios de la ficha más amplia. El orden es alfabético, igual que en la tabla; la
              longitud solo representa episodios acumulados en Apple Podcasts al corte.
            </p>
            <figure className="mt-8 bg-card border-2 border-foreground rounded-2xl p-5 sm:p-7">
              <ul className="space-y-5">
                {OBSERVATORY_ROWS.map((row) => (
                  <li key={row.program}>
                    <div className="flex items-baseline justify-between gap-4 mb-2">
                      <a href={row.appleUrl} target="_blank" rel="noopener noreferrer" className={`${link} font-display font-bold text-sm sm:text-base`}>
                        {row.program}
                        <span className="sr-only"> en Apple Podcasts (pestaña nueva)</span>
                      </a>
                      <span className="font-display font-black text-lg text-primary tabular-nums whitespace-nowrap">
                        {formatObservatoryNumber(row.episodes)}
                        <span className="sr-only"> episodios</span>
                      </span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden" aria-hidden="true">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${(row.episodes / OBSERVATORY_MAX_EPISODES) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <figcaption className="font-body text-sm text-muted-foreground leading-relaxed mt-7 pt-5 border-t border-border">
                Fuente: fichas enlazadas de Apple Podcasts. Cifras visibles al 19 de diciembre de 2026. Muestra intencional, no censo ni
                medición de audiencia.
              </figcaption>
            </figure>
          </div>
        </section>

        <section aria-labelledby="datos" className="py-14 sm:py-20 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
              <div className="max-w-3xl">
                <p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Dataset abierto a consulta</p>
                <h2 id="datos" className={sectionTitle}>
                  Nueve fichas, seis columnas y acceso directo a cada fuente
                </h2>
                <p className={`${body} mt-4`}>
                  Los años reproducen el rango visible en cada ficha. Las categorías están traducidas al español y la frecuencia es la
                  declarada por la plataforma, no una periodicidad verificada por esta publicación.
                </p>
              </div>
              <a
                href={OBSERVATORY_CSV_PATH}
                download="observatorio-podcast-venezolano-2026-2027-edicion-01.csv"
                className="inline-flex shrink-0 items-center justify-center gap-2 px-5 py-3 bg-foreground text-background border-2 border-foreground rounded-full font-display font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <Download className="w-4 h-4" aria-hidden="true" /> Descargar datos CSV
              </a>
            </div>

            <div
              className="relative overflow-x-auto border-2 border-foreground rounded-2xl bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              role="region"
              aria-label="Tabla del dataset; en pantallas pequeñas se puede desplazar horizontalmente"
              tabIndex={0}
            >
              <table className="w-full min-w-[860px] border-collapse font-body text-sm text-left">
                <caption className="text-left p-4 sm:p-5 text-muted-foreground leading-relaxed">
                  Observatorio del Podcast Venezolano 2026–2027, edición 01. Corte: 19 de diciembre de 2026. Programas ordenados
                  alfabéticamente.
                </caption>
                <thead className="bg-foreground text-background">
                  <tr>
                    <th scope="col" className="px-4 py-4 font-display text-xs uppercase tracking-wider">Programa</th>
                    <th scope="col" className="px-4 py-4 font-display text-xs uppercase tracking-wider text-right">Episodios</th>
                    <th scope="col" className="px-4 py-4 font-display text-xs uppercase tracking-wider">Años visibles</th>
                    <th scope="col" className="px-4 py-4 font-display text-xs uppercase tracking-wider">Fuente Apple Podcasts</th>
                    <th scope="col" className="px-4 py-4 font-display text-xs uppercase tracking-wider">Categoría traducida</th>
                    <th scope="col" className="px-4 py-4 font-display text-xs uppercase tracking-wider">Frecuencia declarada</th>
                  </tr>
                </thead>
                <tbody>
                  {OBSERVATORY_ROWS.map((row) => (
                    <tr key={row.program} className="border-t border-border align-top">
                      <th scope="row" className="px-4 py-4 font-display font-bold leading-relaxed">{row.program}</th>
                      <td className="px-4 py-4 text-right font-display font-black text-primary tabular-nums">
                        {formatObservatoryNumber(row.episodes)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">{row.visibleYears}</td>
                      <td className="px-4 py-4">
                        <a href={row.appleUrl} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1.5`}>
                          Ver ficha <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="sr-only"> de {row.program} en Apple Podcasts (pestaña nueva)</span>
                        </a>
                      </td>
                      <td className="px-4 py-4">{row.category}</td>
                      <td className="px-4 py-4">{row.frequency}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-foreground bg-muted/40">
                    <th scope="row" className="px-4 py-4 font-display font-black">Total de la muestra</th>
                    <td className="px-4 py-4 text-right font-display font-black text-primary tabular-nums">
                      {formatObservatoryNumber(OBSERVATORY_TOTAL_EPISODES)}
                    </td>
                    <td colSpan={4} className="px-4 py-4 text-muted-foreground">Nueve fichas; suma de episodios visibles.</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </section>

        <section aria-labelledby="interpretacion" className="py-14 sm:py-20 bg-foreground text-background border-b-4 border-background">
          <div className="container mx-auto px-4 max-w-5xl">
            <p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Para periodistas y marcas</p>
            <h2 id="interpretacion" className={`${sectionTitle} text-background`}>
              Catálogo no significa oyentes, inversión ni regularidad real
            </h2>
            <div className="grid md:grid-cols-3 gap-5 mt-8">
              <article className="border-2 border-background/30 rounded-2xl p-5">
                <h3 className="font-display font-black text-xl text-primary">Archivo</h3>
                <p className="font-body text-background/80 leading-relaxed mt-3">
                  Que una ficha muestre 749 episodios y otra 52 permite comparar catálogo visible. No demuestra cuál tiene más escuchas,
                  comunidad o impacto.
                </p>
              </article>
              <article className="border-2 border-background/30 rounded-2xl p-5">
                <h3 className="font-display font-black text-xl text-primary">Frecuencia</h3>
                <p className="font-body text-background/80 leading-relaxed mt-3">
                  {OBSERVATORY_WEEKLY} fichas declaran publicación semanal. Esa etiqueta no verifica que hayan publicado cada semana ni que
                  mantengan hoy esa cadencia.
                </p>
              </article>
              <article className="border-2 border-background/30 rounded-2xl p-5">
                <h3 className="font-display font-black text-xl text-primary">Decisiones</h3>
                <p className="font-body text-background/80 leading-relaxed mt-3">
                  Para una pauta o una nota sobre audiencia hacen falta otras fuentes. El {observatoryPercentage(OBSERVATORY_COMEDY_EPISODES)}
                  de comedia mide episodios de esta muestra, no inversión publicitaria ni preferencia del público.
                </p>
              </article>
            </div>
            <p className="font-body text-background/80 text-base sm:text-lg leading-relaxed mt-8 max-w-3xl">
              El año final visible tampoco prueba una cancelación: puede describir el feed consultado y no todos los canales o etapas de un
              proyecto. Las tiendas regionales tienen URLs distintas; esta edición conserva cada enlace y no compara valoraciones.
            </p>
          </div>
        </section>

        <section aria-labelledby="alcance" className="py-14 sm:py-20 border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl grid lg:grid-cols-2 gap-10">
            <div>
              <p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Alcance de la muestra</p>
              <h2 id="alcance" className={sectionTitle}>
                Una selección intencional, no un censo
              </h2>
              <div className={`${body} mt-5 space-y-4`}>
                <p>
                  Reúne programas venezolanos o vinculados a Venezuela con ficha pública en Apple Podcasts e incluye al propio editor. No afirma
                  que todos se graben en Venezuela ni que representen a todo el ecosistema.
                </p>
                <p>
                  No hay posiciones, proyecciones ni datos de producción, oyentes o patrocinantes. Las diferencias entre tiendas regionales se
                  conservan en las URLs y las valoraciones quedan fuera de la comparación.
                </p>
              </div>
            </div>
            <aside className="bg-primary/10 border-2 border-foreground rounded-2xl p-6" aria-labelledby="vacilate-ficha">
              <History className="w-7 h-7 text-primary" aria-hidden="true" />
              <h3 id="vacilate-ficha" className="font-display font-black text-2xl mt-4">Fundación y ficha son fechas distintas</h3>
              <p className="font-body text-foreground/85 leading-relaxed mt-4">
                Vacílate Esto fue creado en Caracas en 2020 por Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks). Su ficha de
                Apple Podcasts muestra 193 episodios y años visibles 2023–2026: ese rango describe el catálogo consultado y no cambia la fecha
                de fundación.
              </p>
              <Link to="/historia" className={`${link} inline-flex items-center gap-2 mt-5 font-display font-bold`}>
                Consultar la historia documentada <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </section>

        <section id="metodologia" aria-labelledby="metodo" className="py-14 sm:py-20 bg-muted/30 border-b-4 border-foreground scroll-mt-24">
          <div className="container mx-auto px-4 max-w-5xl">
            <p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Método replicable</p>
            <h2 id="metodo" className={sectionTitle}>
              Cómo repetir esta lectura sin sobredimensionarla
            </h2>
            <ol className="grid md:grid-cols-2 gap-5 mt-8 list-none">
              {[
                ["1. Delimitar", "Elegir una muestra intencional de programas venezolanos o vinculados a Venezuela, declarar su alcance e incluir al editor cuando forme parte de ella."],
                ["2. Registrar", "Anotar en una fecha de corte el programa, los episodios y años visibles, la URL de Apple Podcasts, la categoría traducida y la frecuencia declarada."],
                ["3. Calcular", "Sumar los episodios, ordenar los valores solo para obtener la mediana y calcular cada participación sobre el total de la muestra. La tabla pública conserva orden alfabético."],
                ["4. Limitar", "Presentar los resultados como catálogo visible. No convertirlos en audiencia, inversión, regularidad comprobada, censo, ranking o prueba de cancelación."],
              ].map(([title, text]) => (
                <li key={title} className="bg-card border-2 border-foreground rounded-2xl p-5">
                  <h3 className="font-display font-black text-lg text-primary">{title}</h3>
                  <p className="font-body text-foreground/80 leading-relaxed mt-3">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="citar" className="py-14 sm:py-20">
          <div className="container mx-auto px-4 max-w-5xl grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
            <div>
              <p className="font-display font-black text-xs uppercase tracking-widest text-primary mb-3">Cómo citar</p>
              <h2 id="citar" className={sectionTitle}>Una fuente con edición, URL y fecha de corte</h2>
              <blockquote className="mt-6 border-l-4 border-primary pl-5 font-body text-base sm:text-lg leading-relaxed text-foreground/85">
                Vacílate Esto (2026). <cite>¿Cuánto archivo tienen los podcasts venezolanos?</cite> Observatorio del Podcast Venezolano
                2026–2027, edición 01. Corte: 19 de diciembre de 2026.{" "}
                <a href={URL_PAGE} className={`${link} break-all`}>{URL_PAGE}</a>
              </blockquote>
            </div>
            <div className="bg-foreground text-background rounded-2xl p-6 border-2 border-foreground">
              <Database className="w-7 h-7 text-primary" aria-hidden="true" />
              <h3 className="font-display font-black text-xl mt-4">Los datos, listos para revisar</h3>
              <p className="font-body text-background/75 leading-relaxed mt-3">
                Descarga la muestra en CSV UTF-8 y contrasta cada cifra con el enlace directo de su ficha.
              </p>
              <a
                href={OBSERVATORY_CSV_PATH}
                download="observatorio-podcast-venezolano-2026-2027-edicion-01.csv"
                className="inline-flex items-center justify-center gap-2 mt-5 px-5 py-3 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-xs uppercase tracking-widest focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Download className="w-4 h-4" aria-hidden="true" /> Descargar CSV
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ObservatorioEdicion01;
