/**
 * Complementos de la portada de la biblioteca: accesos a gastronomía, viajes y deportes
 * (material que ya existe en el sitio) y los formatos reales del canal de YouTube.
 * Módulo sin dependencias de React.
 */
import episodes from "./episodeTranscripts.json";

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

const LIVE_TITLE = /stre+a?ming|\blive\b|en vivo/i;
const all = episodes as { title: string }[];
export const LIVE_COUNT = all.filter((e) => LIVE_TITLE.test(e.title)).length;
export const EPISODE_COUNT = all.length;

export interface YoutubeFormat { name: string; text: string; cta: string; href: string }
/** Los tres formatos con que el canal publica: videos largos, Shorts y transmisiones en vivo. */
export const YOUTUBE_FORMATS: YoutubeFormat[] = [
  { name: "Episodios largos", text: `Las conversaciones completas. ${EPISODE_COUNT} videos largos tienen transcripción en el sitio, contando las transmisiones.`, cta: "Ver los episodios", href: "/episodios" },
  { name: "Shorts", text: "Videos verticales de alrededor de un minuto. Ahí viven los Cuentos, que arrancan con «¿me creerías si te digo…?».", cta: "Buscar un Short por tema", href: "/temas" },
  { name: "Transmisiones en vivo", text: `Los streamings del canal, que quedan guardados como videos largos. ${LIVE_COUNT} tienen transcripción.`, cta: "Buscar en las transmisiones", href: "/buscador?q=streaming" },
];
