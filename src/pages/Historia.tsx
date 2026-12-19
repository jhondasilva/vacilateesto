import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ArchiveLinks from "@/components/ArchiveLinks";
import { SITE } from "@/lib/seo";
import { PRESS_LINKS } from "@/data/pressCoverage";
import { History, ExternalLink } from "lucide-react";

const TITLE = "Historia de Vacílate Esto: cronología documentada desde 2020";
const DESCRIPTION =
  "Cronología de Vacílate Esto desde Caracas en 2020: El Podcast Eterno de 40 horas, 16 minutos y 22 segundos, Pelotica de Goma, Cannes Lions 2025 y Podcast en la Cumbre, con sus fuentes.";
const URL_PAGE = `${SITE}/historia`;

type Source = { label: string; href: string };

/** Fuente del archivo de prensa: falla en build si la URL deja de existir en el archivo. */
const press = (url: string, label: string): Source => {
  if (!PRESS_LINKS.some((l) => l.url === url)) throw new Error(`Fuente fuera del archivo de prensa: ${url}`);
  return { label, href: url };
};

type Entry = {
  id: string;
  date: string;
  dateTime: string;
  title: string;
  body: React.ReactNode;
  sources: Source[];
};

const a = "underline decoration-2 underline-offset-2 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";

const TIMELINE: Entry[] = [
  {
    id: "2020",
    date: "2020",
    dateTime: "2020",
    title: "Vacílate Esto nace en Caracas",
    body: (
      <>
        Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks) crean Vacílate Esto en Caracas. Lo produce El Patio
        Content Studio. Sus perfiles están en la página de <Link to="/hosts" className={a}>conductores</Link>.
      </>
    ),
    sources: [
      { label: "Conductores de Vacílate Esto", href: "/hosts" },
      { label: "Qué es Vacílate Esto: guía del canal", href: "/blog/que-es-vacilate-esto-guia-canal-youtube" },
    ],
  },
  {
    id: "2022",
    date: "Julio de 2022",
    dateTime: "2022-07",
    title: "El Podcast Eterno: 40 horas, 16 minutos y 22 segundos",
    body: (
      <>
        En julio de 2022, Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks) realizaron una transmisión en
        vivo de 40 horas, 16 minutos y 22 segundos dedicada a la historia de internet. Mundo UR y El Estímulo publicaron
        anuncios previos; las notas posteriores contaron el resultado como el récord del podcast más largo del mundo,
        según la prensa de 2022. La cobertura internacional de EFE señaló que los protagonistas iban a solicitar la
        certificación: esta cronología no afirma homologación Guinness ni vigencia actual.
      </>
    ),
    sources: [
      press(
        "https://mundour.com/2022/07/06/creadores-venezolanos-buscan-romper-el-record-mundial-del-podcast-mas-largo-con-40-horas-ininterrumpidas-de-transmision/",
        "Mundo UR · anuncio · 6 de julio de 2022",
      ),
      press("https://eldiario.com/2022/07/30/podcast-eterno-mas-largo-del-mundo/", "El Diario · resultado · 30 de julio de 2022"),
      press(
        "https://www.elcomercio.com/tendencias/redes-sociales/podcast-venezolano-record-guinness-horas-transmision/",
        "El Comercio · republicación de EFE",
      ),
      press(
        "https://www.primerahora.com/noticias/ciencia-tecnologia/notas/un-podcast-de-40-horas-el-record-venezolano-en-honor-al-internet/",
        "Primera Hora · republicación de EFE",
      ),
      { label: "Unión Radio / Mundo UR en Radio y televisión", href: "/prensa#radio-television" },
      { label: "Archivo filtrado: 22 referencias de El Podcast Eterno", href: "/prensa?tema=podcast-eterno" },
      { label: "Página de El Podcast Eterno", href: "/podcast-eterno" },
    ],
  },
  {
    id: "2023-2024",
    date: "Diciembre de 2023 – septiembre de 2024",
    dateTime: "2023-12",
    title: "Primer Torneo de Pelotica de Goma",
    body: (
      <>
        El torneo se anuncia en diciembre de 2023. En enero de 2024 El Diario publica las reglas, los seleccionados del
        draft, una entrevista a los creadores y una nota sobre el estadio. La programación de La Mega 2024 incluyó a
        Vacílate Esto de 19 a 20 h; Mundo UR publicó después la entrevista de Partidazos con JhonSnacks y el segundo split.
        Venevisión dedicó dos notas a la transmisión. El juego de calle se convirtió en un torneo con reglas, equipos y
        transmisiones; ese recorrido se resume en{" "}
        <Link to="/premios#impacto-pelotica" className={a}>el impacto de Vacílate Esto en la Pelotica de Goma</Link>.
      </>
    ),
    sources: [
      press(
        "https://www.elimpulso.com/2023/12/28/pulsoempresarial-vacilate-esto-anuncia-el-primer-torneo-de-pelotica-de-goma/",
        "El Impulso · 28 de diciembre de 2023",
      ),
      press("https://eldiario.com/2024/01/08/torneo-pelotica-de-goma-vacilate-esto-reglas/", "El Diario · reglas · 8 de enero de 2024"),
      press(
        "https://eldiario.com/2024/01/25/creadores-torneo-pelotica-de-goma-vacilate-esto/",
        "El Diario · entrevista a los creadores · 25 de enero de 2024",
      ),
      press(
        "https://eldiario.com/2024/01/27/asi-es-el-estadio-del-torneo-pelotica-de-goma-vacilate/",
        "El Diario · el estadio · 27 de enero de 2024",
      ),
      press(
        "https://mundour.com/2024/01/15/conoce-la-programacion-de-la-mega-para-este-2024/",
        "Mundo UR · programación de La Mega 2024 · 19–20 h",
      ),
      press(
        "https://mundour.com/2024/02/16/todo-sobre-el-torneo-de-pelotica-de-goma-con-jhon-snacks/",
        "Mundo UR · Partidazos con JhonSnacks · febrero de 2024",
      ),
      press(
        "https://mundour.com/2024/09/25/el-torneo-pelotica-de-goma-vacilate-esto-toma-caracas-con-su-segundo-split/",
        "Mundo UR · segundo split · septiembre de 2024",
      ),
      press(
        "https://www.venevision.com/nota/venevision-transmitira-el-primer-torneo-de-pelotica-de-goma-de-venezuela",
        "Venevisión · transmisión del primer torneo",
      ),
      { label: "Radio y televisión por circuito", href: "/prensa#radio-television" },
      { label: "Qué es Pelotica de Goma", href: "/blog/que-es-pelotica-de-goma" },
    ],
  },
  {
    id: "2025-radio-ia",
    date: "Marzo de 2025",
    dateTime: "2025-03",
    title: "Vacílate Esto IA, un programa de radio hecho con inteligencia artificial",
    body: (
      <>
        Sale al aire Vacílate Esto IA. PRODU y otros medios lo reseñaron como un programa de radio realizado por
        completo con inteligencia artificial; la condición de «primero en Venezuela» es de esos titulares.
      </>
    ),
    sources: [
      press(
        "https://www.produ.com/mercadeo/noticias/vacilate-esto-ia-primer-programa-radio-inteligencia-artificial-venezuela/",
        "PRODU",
      ),
      press("https://www.elfarandi.com/2025/03/19/vacilate-esto-ai-radio-en-venezuela/", "El Farandi · 19 de marzo de 2025"),
      press("https://www.asilodigital.com/p/radio-venezolana-vacilate-esto-ia", "Asilo Digital"),
    ],
  },
  {
    id: "2025-cannes",
    date: "Junio de 2025",
    dateTime: "2025-06",
    title: "León de Plata en Cannes Lions para Saving Pelotica de Goma",
    body: (
      <>
        <em>Saving Pelotica de Goma</em> recibe un León de Plata en Entertainment Lions for Sport. El detalle y el resto
        de festivales están en <Link to="/premios" className={a}>premios y reconocimientos</Link>.
      </>
    ),
    sources: [
      {
        label: "Resultados oficiales · Cannes Lions 2025, Entertainment Lions for Sport",
        href: "https://www.lovethework.com/en/awards/results/cannes-lions?entry_type_id=35&year=2025",
      },
      press(
        "https://www.produ.com/especiales/festival-de-cannes-lions-2025/noticias/venezuela-se-alza-en-cannes-con-un-leon-de-plata-para-saving-pelotica-de-goma-que-celebra-la-cultura-del-deporte-en-latam/",
        "PRODU",
      ),
    ],
  },
  {
    id: "2025-naiguata",
    date: "Agosto de 2025",
    dateTime: "2025-08",
    title: "Pico Naiguatá, primera salida de Podcast en la Cumbre",
    body: <>Comienza Podcast en la Cumbre con el ascenso al Pico Naiguatá, en el Ávila.</>,
    sources: [
      { label: "Podcast en la Cumbre", href: "/podcast-en-la-cumbre" },
      { label: "Episodio Pico Naiguatá en YouTube", href: "https://www.youtube.com/watch?v=NdrcKpsD0UU" },
      { label: "Cómo subir el Pico Naiguatá", href: "/blog/como-subir-pico-naiguata" },
    ],
  },
  {
    id: "2025-pelotica-transmisiones",
    date: "Septiembre – octubre de 2025",
    dateTime: "2025-09",
    title: "El torneo se transmite por FM Center e IVC",
    body: (
      <>
        Siete crónicas de El Diario documentan jornadas del torneo y acreditan sus transmisiones por FM Center en radio
        e IVC en TV. La autoría periodística es de El Diario; el bloque de Radio y televisión las reúne sin convertirlas
        en entrevistas ni en cobertura de otros proyectos.
      </>
    ),
    sources: [
      press(
        "https://eldiario.com/2025/09/14/torneo-pelotica-de-goma-vacilate-momentos-segunda-jornada-caracas/",
        "El Diario · segunda jornada · 14 de septiembre de 2025",
      ),
      press(
        "https://eldiario.com/2025/10/05/torneo-de-pelotica-de-goma-vacilate-resultados-5-de-octubre/",
        "El Diario · jornada del 5 de octubre de 2025",
      ),
      { label: "Las siete crónicas en Radio y televisión", href: "/prensa#radio-television" },
    ],
  },
  {
    id: "2025-roraima",
    date: "Noviembre de 2025",
    dateTime: "2025-11",
    title: "Monte Roraima, segunda expedición",
    body: (
      <>
        La segunda expedición de Podcast en la Cumbre llega al Monte Roraima. Contrapunto publicó el anuncio previo y
        Agenda Cultural CCS la nota posterior, el 13 de noviembre.
      </>
    ),
    sources: [
      press(
        "https://contrapunto.com/actualidad-3/viral/podcast-en-la-cumbre-se-prepara-para-ascender-el-monte-roraima-en-su-segunda-expedicion-audiovisual/",
        "Contrapunto · anuncio previo",
      ),
      press(
        "https://agendaculturalccsblog.wordpress.com/2025/11/13/vacilate-esto-conquista-la-cima-monte-roraima/",
        "Agenda Cultural CCS · 13 de noviembre de 2025",
      ),
      { label: "Episodio Roraima en YouTube", href: "https://www.youtube.com/watch?v=NZWSKJvOdXg" },
      { label: "Streaming from the Lost World", href: "/streaming-from-the-lost-world" },
    ],
  },
  {
    id: "2026-pelotica",
    date: "Agosto – septiembre de 2026",
    dateTime: "2026-08",
    title: "Liga Profesional y fase final del torneo nacional",
    body: (
      <>
        Mundo UR publicó una entrevista de Onda con Juan Carlos Martínez sobre la Liga Profesional a beneficio del
        béisbol infantil de La Guaira y, en septiembre, una nota sobre la fase final del torneo nacional.
      </>
    ),
    sources: [
      press(
        "https://mundour.com/2026/08/28/liga-profesional-de-pelotica-de-goma-se-realizara-a-beneficio-del-beisbol-infantil-de-la-guaira/",
        "Mundo UR · Onda con Juan Carlos Martínez · 28 de agosto de 2026",
      ),
      press(
        "https://mundour.com/2026/09/16/la-pelotica-de-goma-consolida-su-regreso-a-las-calles-caraquenas-con-la-fase-final-de-su-torneo-nacional/",
        "Mundo UR · fase final · 16 de septiembre de 2026",
      ),
      { label: "Unión Radio / Mundo UR en Radio y televisión", href: "/prensa#radio-television" },
    ],
  },
  {
    id: "2026-pico-bolivar",
    date: "21 de noviembre de 2026",
    dateTime: "2026-11-21",
    title: "Pico Bolívar: introducción en la cumbre y conversación en el campamento Albornoz",
    body: (
      <>
        En la tercera expedición de Podcast en la Cumbre, la introducción se graba en el Pico Bolívar y la conversación
        en el campamento Albornoz. Agenda Cultural CCS publicó el anuncio el 17 de noviembre; Contrapunto y La Voz del
        Tuy, el relato posterior al ascenso.
      </>
    ),
    sources: [
      press(
        "https://agendaculturalccs.com/blog/2026/11/17/vacilate-esto-estudio-podcast-cumbre-pico-bolivar-noviembre-2026/",
        "Agenda Cultural CCS · anuncio · 17 de noviembre de 2026",
      ),
      press(
        "https://contrapunto.com/cultura/eventos/el-podcast-vacilate-esto-alcanza-la-cima-del-pico-bolivar-y-documenta-su-ascenso-en-transmisiones-en-vivo/",
        "Contrapunto · después del ascenso",
      ),
      press("https://lavozdeltuy.com/vacilate-esto-ascenso-al-pico-bolivar-en-directo/", "La Voz del Tuy · después del ascenso"),
      { label: "Crónica de la ruta al Pico Bolívar", href: "/blog/podcast-en-la-cumbre-pico-bolivar-cronica" },
    ],
  },
];

const Historia = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${URL_PAGE}#webpage`,
        url: URL_PAGE,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "es-VE",
        dateModified: "2026-12-19",
        about: { "@id": `${SITE}/#organization` },
        mentions: [{ "@id": `${SITE}/#juansofa` }, { "@id": `${SITE}/#jhonsnacks` }],
        mainEntity: {
          "@type": "ItemList",
          name: "Cronología de Vacílate Esto",
          numberOfItems: TIMELINE.length,
          itemListElement: TIMELINE.map((e, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: `${e.date}: ${e.title}`,
            url: `${URL_PAGE}#${e.id}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Historia", item: URL_PAGE },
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
        <section className="py-14 sm:py-20 bg-foreground text-background border-b-4 border-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <p className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground border-2 border-background rounded-full mb-6 rotate-[-2deg] font-display font-black text-xs uppercase tracking-widest">
              <History className="w-4 h-4" aria-hidden="true" /> Historia
            </p>
            <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl tracking-[-0.04em] leading-[0.92]">
              De Caracas, 2020, al <span className="italic text-primary">Pico Bolívar</span>
            </h1>
            <p className="font-body text-background/80 text-base sm:text-lg leading-relaxed mt-6 max-w-3xl">
              Cronología editorial de Vacílate Esto. Solo aparecen los momentos que tienen una fuente enlazada, propia o
              de la <Link to="/prensa" className="underline decoration-2 underline-offset-2 hover:text-primary">sala de prensa</Link>;
              los años sin entrada quedan sin entrada.
            </p>
          </div>
        </section>

        <section aria-labelledby="cronologia" className="py-12 sm:py-20">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 id="cronologia" className="sr-only">
              Cronología
            </h2>
            <ol className="relative border-l-4 border-foreground ml-2 sm:ml-4">
              {TIMELINE.map((e) => (
                <li key={e.id} id={e.id} className="relative pl-6 sm:pl-10 pb-12 last:pb-0 scroll-mt-24">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[14px] top-1 w-6 h-6 rounded-full bg-primary border-4 border-foreground"
                  />
                  <p className="font-display font-black text-sm uppercase tracking-widest text-primary">
                    <time dateTime={e.dateTime}>{e.date}</time>
                  </p>
                  <h3 className="font-display font-black text-2xl sm:text-3xl tracking-[-0.03em] leading-tight mt-2">
                    {e.title}
                  </h3>
                  <p className="font-body text-base sm:text-lg text-foreground/85 leading-relaxed mt-3">{e.body}</p>
                  <div className="mt-4 bg-muted/40 border-2 border-foreground/15 rounded-xl p-4">
                    <p className="font-display font-black text-[11px] uppercase tracking-widest text-muted-foreground">Fuentes</p>
                    <ul className="mt-2 grid gap-1.5 font-body text-sm">
                      {e.sources.map((s) =>
                        s.href.startsWith("/") ? (
                          <li key={s.href}>
                            <Link to={s.href} className={a}>
                              {s.label}
                            </Link>
                          </li>
                        ) : (
                          <li key={s.href}>
                            <a href={s.href} target="_blank" rel="noopener noreferrer" className={`${a} break-words`}>
                              {s.label}
                              <ExternalLink className="inline w-3 h-3 ml-1" aria-hidden="true" />
                              <span className="sr-only"> (pestaña nueva)</span>
                            </a>
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <ArchiveLinks current="/historia" />
      </main>

      <Footer />
    </div>
  );
};

export default Historia;
