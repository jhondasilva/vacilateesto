// Lectura de los archivos estáticos del índice temático (public/archivo).
import { isValidVideoId } from "@/lib/episodes";
import type { EpisodeArchive, TopicArchive } from "@/data/archive";

const SLUG = /^[a-z0-9-]{2,80}$/;

/** null cuando el episodio todavía no tiene índice generado. */
export async function fetchEpisodeArchive(videoId: string): Promise<EpisodeArchive | null> {
  if (!isValidVideoId(videoId)) return null;
  const res = await fetch(`/archivo/episodios/${videoId}.json`);
  if (res.status === 404 || !(res.headers.get("content-type") ?? "").includes("json")) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as EpisodeArchive;
  if (data?.id !== videoId || !Array.isArray(data.passages)) return null;
  return data;
}

export async function fetchTopicArchive(slug: string): Promise<TopicArchive | null> {
  if (!SLUG.test(slug)) return null;
  const res = await fetch(`/archivo/temas/${slug}.json`);
  if (res.status === 404 || !(res.headers.get("content-type") ?? "").includes("json")) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as TopicArchive;
  if (data?.slug !== slug || !Array.isArray(data.episodes)) return null;
  return data;
}
