/**
 * Complementos de la portada de la biblioteca: accesos a gastronomía, viajes y deportes
 * (material que ya existe en el sitio) y los formatos reales del canal de YouTube.
 * Módulo sin dependencias de React.
 */
import playlists from "./channelPlaylists.json";

export interface ExploreGroup { name: string; links: { label: string; href: string }[] }
export const EXPLORE_LINKS: ExploreGroup[] = [
  { name: "Gastronomía", links: [
    { label: "Colección: Gastronomía", href: "/biblioteca/gastronomia" },
    { label: "Tema: Gastronomía venezolana", href: "/temas/gastronomia-venezolana" },
    { label: "Tema: Ramen y The Rameniers", href: "/temas/ramen-y-the-rameniers" },
  ] },
  { name: "Viajes", links: [
    { label: "Tema: Turismo en Venezuela", href: "/temas/turismo-en-venezuela" },
    { label: "Tema: Montaña y aventura", href: "/temas/montana-y-aventura" },
    { label: "Podcast en la Cumbre", href: "/podcast-en-la-cumbre" },
  ] },
  { name: "Deportes", links: [
    { label: "Tema: Fútbol", href: "/temas/futbol" },
    { label: "Tema: Béisbol", href: "/temas/beisbol" },
    { label: "Tema: Deportes y atletas", href: "/temas/deportes-y-atletas" },
    { label: "Tema: Pelotica de Goma", href: "/temas/pelotica-de-goma" },
  ] },
];

export interface YoutubeFormat {
  slug: string; name: string; text: string; cta: string; href: string; playlistTitle: string;
  siteLink?: { label: string; href: string };
}
/** Snapshot público del canal: nombres y URLs exactos, comprobados el 20/12/2026.
 * No deriva pertenencia a una lista a partir del título, tema o duración de un video.
 */
export const PLAYLIST_SOURCE = "https://www.youtube.com/@Vacilateestopodcast/playlists";
export const PLAYLIST_CHECKED_AT = "2026-12-20";
function format(slug: string, name: string, playlistTitle: string, text: string, siteLink?: YoutubeFormat["siteLink"]): YoutubeFormat {
  const playlist = playlists.find((p) => p.title === playlistTitle);
  if (!playlist) throw new Error(`Falta la lista verificada: ${playlistTitle}`);
  return { slug, name, playlistTitle, text, cta: `Ver ${name} en YouTube`, href: playlist.href, siteLink };
}
export const YOUTUBE_FORMATS: YoutubeFormat[] = [
  format("podcast", "Vacílate Esto Podcast", "Vacílate Esto Podcast", "Historias, misterios y curiosidades en las conversaciones de Juan y Jhon.", { label: "Página del Podcast", href: "/podcast" }),
  format("charlas", "Charlas", "Vacílate Esto Charlas", "Conversaciones con invitados.", { label: "Página de Charlas", href: "/charlas" }),
  format("marketing-edition", "Marketing Edition", "Vacílate Esto Marketing Edition", "Publicidad, marcas y tendencias.", { label: "Página de Marketing Edition", href: "/marketing-edition" }),
  format("cuentos", "Cuentos", "Vacílate Esto Cuentos", "Cortos de cultura pop e historias de todo el mundo.", { label: "Página de Cuentos", href: "/cuentos" }),
  format("comiendo", "Comiendo", "Vacílate Esto Comiendo", "Rutas gastronómicas: lugares, platos y experiencias alrededor de la comida.", { label: "Página de Comiendo", href: "/comiendo" }),
  format("metraje", "Metraje", "Vacílate Esto Metraje", "Juan lleva a Jhon o Jhon lleva a Juan a un lugar fuera del estudio para contar sus historias.", { label: "Página de Metraje", href: "/metraje" }),
  format("podcast-en-la-cumbre", "Podcast en la Cumbre", "Vacílate Esto Podcast en la Cumbre", "Conversaciones y recorridos de montaña.", { label: "Conocer Podcast en la Cumbre", href: "/podcast-en-la-cumbre" }),
  format("pelotica-de-goma", "Pelotica de Goma", "Pelotica de Goma", "El torneo y sus jornadas en el canal.", { label: "Página de Deportes", href: "/deportes" }),
  format("vacilate-el-mundial", "Vacílate El Mundial", "Vacílate El Mundial", "El archivo de conversaciones y experiencias alrededor del Mundial.", { label: "Explorar el archivo del Mundial", href: "/vacilate-el-futbol" }),
  format("podcast-eterno", "El Podcast Eterno", "El Podcast Eterno", "El proyecto y las conversaciones de El Podcast Eterno.", { label: "Conocer El Podcast Eterno", href: "/podcast-eterno" }),
];
export const YOUTUBE_SUPPORT_LISTS: YoutubeFormat[] = [
  format("streaming", "Streaming", "Vacílate Esto - Streaming", "Transmisiones del canal."),
  format("promos", "Promos", "Vacílate Esto - Promos", "Piezas promocionales del canal."),
];
