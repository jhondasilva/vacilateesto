import { OBSERVATORY_ROWS, OBSERVATORY_CUTOFF, formatObservatoryNumber } from "./observatorioPodcast";

export { OBSERVATORY_CUTOFF, formatObservatoryNumber };
export const EDITION_02_CSV_PATH = "/downloads/observatorio-podcast-venezolano-2026-2027-edicion-02.csv";
export const EDITION_02_COLUMNS = ["programa", "años visibles", "episodios", "fuente Apple Podcasts"] as const;
export const EDITION_02_TITLE = "50 podcasts vinculados a Venezuela";
export const EDITION_02_DESCRIPTION = "Edición 02 del Observatorio: 50 fichas vinculadas a Venezuela, 6.694 episodios, mediana de 69, método exploratorio y CSV. Corte: 19 de diciembre de 2026.";
export const DISCOVERY_DIRECTORIES = [
  "https://podcast.feedspot.com/venezuela_podcasts_es/",
  "https://podcast.feedspot.com/venezuela_podcasts/",
  "https://podcast.feedspot.com/caracas_podcasts/",
] as const;

// Nombres, períodos, cifras y URLs aportados por el editor; sin consultas externas.
const additions: readonly (readonly [string, string, number, string])[] = [
  ["Cuello Blanco, Manos Sucias", "2026", 6, "https://podcasts.apple.com/us/podcast/id1872501127"],
  ["5EN5", "2026", 82, "https://podcasts.apple.com/us/podcast/id6804877877"],
  ["La Grieta", "2026", 7, "https://podcasts.apple.com/us/podcast/id6794378208"],
  ["Servicio de Información Venezuela", "2019 - 2022", 150, "https://podcasts.apple.com/us/podcast/servicio-de-informaci%C3%B3n-venezuela/id1448645304"],
  ["traficovisual", "2021 - 2026", 29, "https://podcasts.apple.com/us/podcast/traficovisual/id1559090758"],
  ["Voces del Cine Venezolano", "2022 - 2025", 101, "https://podcasts.apple.com/us/podcast/voces-del-cine-venezolano/id1656525334"],
  ["Lo Vi con MelanioBar", "2026", 178, "https://podcasts.apple.com/us/podcast/id6812043399"],
  ["Tierra de Gracia: Un país hecho de mitos", "2026", 8, "https://podcasts.apple.com/us/podcast/id1885711192"],
  ["Legados Antropológicos Venezolanos", "2026", 11, "https://podcasts.apple.com/us/podcast/id6807327541"],
  ["El Peo en Venezuela", "2026", 99, "https://podcasts.apple.com/us/podcast/id6809237332"],
  ["Tertulia y Dinero", "2021 - 2026", 172, "https://podcasts.apple.com/us/podcast/tertulia-y-dinero/id1569132015"],
  ["Apóstol Mario Luis Suárez", "2010 - 2026", 132, "https://podcasts.apple.com/ve/podcast/ap%C3%B3stol-mario-luis-su%C3%A1rez/id385207727"],
  ["Podcast MercadeoDvo", "2018 - 2025", 50, "https://podcasts.apple.com/us/podcast/podcast-mercadeodvo/id1389084962"],
  ["El Deportista", "2026", 16, "https://podcasts.apple.com/us/podcast/id6807211061"],
  ["EN Detalle", "2026", 17, "https://podcasts.apple.com/us/podcast/id6805617555"],
  ["CONECTADOS VENEZUELA", "2020 - 2026", 223, "https://podcasts.apple.com/us/podcast/conectados-venezuela/id1535540114"],
  ["Un Minuto Con Las Artes www.unminutoconlasartes.com", "2020 - 2026", 602, "https://podcasts.apple.com/us/podcast/un-minuto-con-las-artes-www-unminutoconlasartes-com/id1500319928"],
  ["Páginas de Jazz", "2021 - 2026", 228, "https://podcasts.apple.com/us/podcast/p%C3%A1ginas-de-jazz/id1574057249"],
  ["El Show de Kani Coy", "2023 - 2026", 134, "https://podcasts.apple.com/us/podcast/el-show-de-kani-coy/id1691987695"],
  ["IACYM El Encuentro Bíblico", "2024 - 2026", 141, "https://podcasts.apple.com/us/podcast/iacym-el-encuentro-b%C3%ADblico/id1754168670"],
  ["DESPUÉS DE LA CONSULTA VENEZUELA", "2024 - 2026", 90, "https://podcasts.apple.com/us/podcast/despu%C3%A9s-de-la-consulta-venezuela/id1738168548"],
  ["Más Vida Caracas", "2024 - 2026", 161, "https://podcasts.apple.com/ve/podcast/m%C3%A1s-vida-caracas/id1726086767"],
  ["A mí me pasó también. Un podcast de emigración y superación.", "2025 - 2026", 44, "https://podcasts.apple.com/us/podcast/a-m%C3%AD-me-pas%C3%B3-tambi%C3%A9n/id1797294220"],
  ["Ni lo Uno, ni lo Otro, Sino Todo lo Contrario", "2025 - 2026", 28, "https://podcasts.apple.com/us/podcast/ni-lo-uno-ni-lo-otro-sino-todo-lo-contrario/id1800326052"],
  ["The Real Emprendedor of Venezuela", "2025 - 2026", 15, "https://podcasts.apple.com/us/podcast/the-real-emprendedor-of-venezuela/id1832563289"],
  ["Migrar también se aprende | El Podcast", "2025 - 2026", 14, "https://podcasts.apple.com/us/podcast/id1847405297"],
  ["El Standby", "2026", 12, "https://podcasts.apple.com/pa/podcast/id6806140741"],
  ["Signa Politica", "2026", 12, "https://podcasts.apple.com/us/podcast/id1883491660"],
  ["El Infield", "2026", 14, "https://podcasts.apple.com/us/podcast/id6826977092"],
  ["RIV El Hatillo: Historias y Real Estate", "2026", 5, "https://podcasts.apple.com/us/podcast/id1887091412"],
  ["SIN VISA PARA OPINAR", "2026", 3, "https://podcasts.apple.com/us/podcast/id1888369027"],
  ["El Camerino Podcast", "2024 - 2025", 75, "https://podcasts.apple.com/us/podcast/el-camerino-podcast/id1751843220"],
  ["Rorshok Venezuela Update", "2021 - 2026", 136, "https://podcasts.apple.com/au/podcast/rorshok-venezuela-update/id1563442574"],
  ["INFIELES: El Pódcast", "2026", 8, "https://podcasts.apple.com/us/podcast/id1896884756"],
  ["El Miope en Radio", "2019 - 2026", 184, "https://podcasts.apple.com/us/podcast/el-miope-en-radio/id1473737694"],
  ["Conversando con USBistas", "2021 - 2026", 57, "https://podcasts.apple.com/mx/podcast/conversando-con-usbistas/id1561896153"],
  ["Conversaciones por la Ciudad", "2020", 8, "https://podcasts.apple.com/us/podcast/conversaciones-por-la-ciudad/id1516304457"],
  ["Entabla2", "2013", 17, "https://podcasts.apple.com/us/podcast/entabla2/id602258596"],
  ["Venezuela Insider", "2020 - 2026", 807, "https://podcasts.apple.com/us/podcast/last-week-in-finance/id1525022214"],
  ["Venezuelanalysis Podcast", "2021 - 2026", 51, "https://podcasts.apple.com/us/podcast/venezuelanalysis/id1584725055"],
  ["Veneco Podcast", "2021 - 2026", 26, "https://podcasts.apple.com/us/podcast/veneco-podcast/id1570543916"],
];

export type Edition02Podcast = { id: string; program: string; visibleYears: string; episodes: number; appleUrl: string };
const identity = (row: Omit<Edition02Podcast, "id">): Edition02Podcast => ({ ...row, id: row.appleUrl.match(/\/id(\d+)(?:[/?#]|$)/)![1] });
export const EDITION_02_ROWS: readonly Edition02Podcast[] = [
  ...OBSERVATORY_ROWS.map(({ program, visibleYears, episodes, appleUrl }) => identity({ program, visibleYears, episodes, appleUrl })),
  ...additions.map(([program, visibleYears, episodes, appleUrl]) => identity({ program, visibleYears, episodes, appleUrl })),
].sort((a, b) => a.program.localeCompare(b.program, "es"));

const values = EDITION_02_ROWS.map((row) => row.episodes).sort((a, b) => a - b);
export const EDITION_02_METRICS = {
  count: EDITION_02_ROWS.length,
  total: values.reduce((sum, n) => sum + n, 0),
  median: (values[24] + values[25]) / 2,
  under50: values.filter((n) => n < 50).length,
  from50to99: values.filter((n) => n >= 50 && n < 100).length,
  atLeast100: values.filter((n) => n >= 100).length,
  through2026: EDITION_02_ROWS.filter((row) => row.visibleYears.split(" - ").some((year) => year === "2026")).length,
};
const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
export const matchesEdition02 = (row: Edition02Podcast, query: string) => normalize(row.program).includes(normalize(query.trim()));
const csvCell = (text: string) => `"${text.replace(/"/g, '""')}"`;
export const edition02Csv = () => [
  EDITION_02_COLUMNS.join(","),
  ...EDITION_02_ROWS.map((r) => [csvCell(r.program), csvCell(r.visibleYears), r.episodes, csvCell(r.appleUrl)].join(",")),
].join("\r\n") + "\r\n";
