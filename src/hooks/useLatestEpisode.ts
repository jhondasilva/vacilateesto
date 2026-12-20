import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type LatestEpisode = { video_id: string; title: string; published_at: string | null; thumbnail_url: string | null };

/** Último episodio largo público del canal (solo columnas públicas). */
export const useLatestEpisode = () =>
  useQuery({
    queryKey: ["latest-episode"],
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("yt_videos")
        .select("video_id,title,published_at,thumbnail_url")
        .eq("kind", "podcast")
        .eq("is_available", true)
        .not("title", "ilike", "Live %")
        .order("published_at", { ascending: false, nullsFirst: false })
        .limit(1);
      if (error) throw error;
      return ((data ?? [])[0] ?? null) as LatestEpisode | null;
    },
  });
