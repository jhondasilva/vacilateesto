/**
 * Temas del archivo: une los temas con pasajes revisados (topics.ts) con los que el
 * generador detecta en las transcripciones (archiveTopics.json). Un mismo tema nunca
 * aparece dos veces: la revisión editorial manda en nombre, descripción y variantes.
 * Módulo sin dependencias: también lo usa el generador de HTML estático.
 */
import generated from "./archiveTopics.json";
import { TOPICS, PASSAGES } from "./topics";

interface GeneratedTopic { slug: string; name: string; intro: string; aliases: string[]; episodeCount: number; shortCount: number; episodeIds: string[] }

export interface ArchiveTopic {
  slug: string;
  name: string;
  description: string;
  intro: string;
  /** Sinónimos y variantes de búsqueda que llevan a este tema. */
  aliases: string[];
  /** Episodios con un extracto sobre el tema (detección automática). */
  episodeCount: number;
  shortCount: number;
  episodeIds: string[];
  /** Tiene además pasajes revisados por el editor. */
  curated: boolean;
  /** Tiene extractos detectados automáticamente. */
  generated: boolean;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export const generatedDescription = (t: Pick<GeneratedTopic, "name" | "episodeCount" | "shortCount">) =>
  `${t.name} en Vacílate Esto: ${plural(t.episodeCount, "episodio", "episodios")}${t.shortCount ? ` y ${plural(t.shortCount, "short", "shorts")}` : ""} con extractos de la transcripción automática y enlace al minuto en YouTube.`;

const GENERATED = generated as GeneratedTopic[];
const bySlug = new Map<string, ArchiveTopic>();
for (const g of GENERATED) {
  bySlug.set(g.slug, { ...g, description: generatedDescription(g), curated: false, generated: true });
}
for (const t of TOPICS) {
  const g = bySlug.get(t.slug);
  const curatedIds = [...new Set(PASSAGES.filter((p) => p.topics.includes(t.slug)).map((p) => p.videoId))];
  bySlug.set(t.slug, {
    slug: t.slug, name: t.name, description: t.description, intro: t.intro,
    aliases: [...new Set([...t.aliases, ...(g?.aliases ?? [])])],
    episodeCount: g?.episodeCount ?? 0, shortCount: g?.shortCount ?? 0,
    episodeIds: [...new Set([...(g?.episodeIds ?? []), ...curatedIds])].sort(),
    curated: true, generated: Boolean(g),
  });
}

/** Todos los temas publicados, en orden alfabético (no es un ranking). */
export const ARCHIVE_TOPICS: ArchiveTopic[] = [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
export const archiveTopicBySlug = (slug: string) => bySlug.get(slug);
export const archiveTopicsForEpisode = (videoId: string) => ARCHIVE_TOPICS.filter((t) => t.episodeIds.includes(videoId));
export const archiveTopicsForEpisodes = (videoIds: string[]) => ARCHIVE_TOPICS.filter((t) => videoIds.some((id) => t.episodeIds.includes(id)));

/** Datos por episodio y por tema que escribe scripts/seo/build-archive.mjs en public/archivo. */
export interface ArchivePassage { t: number; h: string; x: string; topic: string | null }
export interface ArchiveQuestion { t: number; q: string; a: string }
export interface EpisodeArchive { id: string; passages: ArchivePassage[]; questions: ArchiveQuestion[]; topics: string[]; related: { id: string; title: string }[] }
export interface TopicArchive {
  slug: string; name: string; intro: string; episodeCount: number; shortCount: number;
  episodes: { id: string; title: string; date: string; t: number; h: string; x: string }[];
  moreEpisodes: { id: string; title: string; t: number }[];
  shorts: { id: string; title: string; date: string; t: number; x: string }[];
  related: { slug: string; name: string }[];
}
export const passageAnchor = (seconds: number) => `pasaje-${Math.max(0, Math.floor(seconds))}`;
export const questionAnchor = (seconds: number) => `pregunta-${Math.max(0, Math.floor(seconds))}`;
export const youtubeAtSecond = (videoId: string, seconds: number) => `https://www.youtube.com/watch?v=${videoId}&t=${Math.max(0, Math.floor(seconds))}s`;
export const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
};
