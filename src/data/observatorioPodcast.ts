export const OBSERVATORY_CUTOFF = "2026-12-19";
export const OBSERVATORY_CSV_PATH = "/downloads/observatorio-podcast-venezolano-2026-2027-edicion-01.csv";

export const OBSERVATORY_CSV_COLUMNS = [
  "programa",
  "episodios",
  "años visibles",
  "fuente Apple Podcasts",
  "categoría traducida",
  "frecuencia declarada",
] as const;

export type ObservatoryPodcast = {
  program: string;
  episodes: number;
  visibleYears: string;
  appleUrl: string;
  category: string;
  frequency: string;
};

const PODCASTS = [
  {
    program: "Vacílate Esto Podcast",
    episodes: 193,
    visibleYears: "2023 - 2026",
    appleUrl: "https://podcasts.apple.com/ve/podcast/vac%C3%ADlate-esto-podcast/id1666351070",
    category: "Marketing",
    frequency: "Diaria",
  },
  {
    program: "Escuela de Nada",
    episodes: 749,
    visibleYears: "2018 - 2026",
    appleUrl: "https://podcasts.apple.com/us/podcast/escuela-de-nada/id1418146560",
    category: "Comedia",
    frequency: "Semanal",
  },
  {
    program: "El Cuartico",
    episodes: 334,
    visibleYears: "2020 - 2026",
    appleUrl: "https://podcasts.apple.com/us/podcast/el-cuartico/id1519264166",
    category: "Comedia",
    frequency: "Semanal",
  },
  {
    program: "Por Eso Estamos Como Estamos",
    episodes: 52,
    visibleYears: "2019 - 2021",
    appleUrl: "https://podcasts.apple.com/mx/podcast/por-eso-estamos-como-estamos/id1460524404",
    category: "Comedia",
    frequency: "Sin dato",
  },
  {
    program: "A Medias",
    episodes: 162,
    visibleYears: "2022 - 2026",
    appleUrl: "https://podcasts.apple.com/us/podcast/a-medias/id1632155506",
    category: "Sociedad y cultura",
    frequency: "Semanal",
  },
  {
    program: "Ni Me Ladilles",
    episodes: 515,
    visibleYears: "2021 - 2026",
    appleUrl: "https://podcasts.apple.com/us/podcast/ni-me-ladilles/id1585365174",
    category: "Comedia",
    frequency: "Semanal",
  },
  {
    program: "Esto es venezueling, desde Venezuela",
    episodes: 106,
    visibleYears: "2025 - 2026",
    appleUrl: "https://podcasts.apple.com/us/podcast/esto-es-venezueling-desde-venezuela/id1821549501",
    category: "Comentario de noticias",
    frequency: "Sin dato",
  },
  {
    program: "Venezolanos",
    episodes: 367,
    visibleYears: "2019 - 2026",
    appleUrl: "https://podcasts.apple.com/us/podcast/venezolanos/id1482990657",
    category: "Historia",
    frequency: "Cada dos semanas",
  },
  {
    program: "Palantespaya",
    episodes: 63,
    visibleYears: "2022 - 2026",
    appleUrl: "https://podcasts.apple.com/pe/podcast/palantespaya/id1657975041",
    category: "Entrevistas musicales",
    frequency: "Mensual",
  },
] as const satisfies readonly ObservatoryPodcast[];

/** Orden editorial de tabla y visualización: alfabético, nunca por volumen. */
export const OBSERVATORY_ROWS: readonly ObservatoryPodcast[] = [...PODCASTS].sort((a, b) =>
  a.program.localeCompare(b.program, "es"),
);

const sum = (rows: readonly ObservatoryPodcast[]) => rows.reduce((total, row) => total + row.episodes, 0);
const sortedEpisodes = OBSERVATORY_ROWS.map((row) => row.episodes).sort((a, b) => a - b);
const middle = Math.floor(sortedEpisodes.length / 2);

export const OBSERVATORY_TOTAL_EPISODES = sum(OBSERVATORY_ROWS);
export const OBSERVATORY_MEDIAN_EPISODES = sortedEpisodes[middle];
export const OBSERVATORY_MIN_EPISODES = sortedEpisodes[0];
export const OBSERVATORY_MAX_EPISODES = sortedEpisodes[sortedEpisodes.length - 1];
export const OBSERVATORY_THROUGH_2026 = OBSERVATORY_ROWS.filter((row) => row.visibleYears.endsWith("2026")).length;
export const OBSERVATORY_WEEKLY = OBSERVATORY_ROWS.filter((row) => row.frequency === "Semanal").length;

export const OBSERVATORY_COMEDY_ROWS = OBSERVATORY_ROWS.filter((row) => row.category === "Comedia");
export const OBSERVATORY_COMEDY_EPISODES = sum(OBSERVATORY_COMEDY_ROWS);

const byEpisodesDescending = [...OBSERVATORY_ROWS].sort((a, b) => b.episodes - a.episodes);
export const OBSERVATORY_TOP_TWO_ROWS = byEpisodesDescending.slice(0, 2);
export const OBSERVATORY_TOP_TWO_EPISODES = sum(OBSERVATORY_TOP_TWO_ROWS);

export const observatoryPercentage = (episodes: number) =>
  `${((episodes / OBSERVATORY_TOTAL_EPISODES) * 100).toFixed(1).replace(".", ",")} %`;

export const formatObservatoryNumber = (value: number) => new Intl.NumberFormat("es-VE").format(value);
