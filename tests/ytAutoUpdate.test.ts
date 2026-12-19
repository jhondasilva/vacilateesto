import { describe, expect, it } from "bun:test";
import { cuesToChunks, parseCaptions, parseTimestamp, prepareCaptions, videoIdFromFileName } from "../supabase/functions/_shared/captions";
import {
  availabilityDecision, classifyKind, isoDurationToSeconds, OFFICIAL_CHANNEL_ID, OFFICIAL_UPLOADS_PLAYLIST,
  shouldContinueIncremental, toCatalogRow,
} from "../supabase/functions/_shared/ytCatalog";
import { liveChunksToSegments, newTranscriptEntries } from "../src/lib/liveTranscripts";
import { coveragePct } from "../src/lib/ytCaptions";

// Formato de subtítulos automáticos de YouTube: cada bloque repite la línea anterior.
const ASR_VTT = `WEBVTT
Kind: captions
Language: es

00:00:00.180 --> 00:00:02.400 align:start position:0%
 
primera<00:00:00.500><c> línea</c><00:00:01.000><c> del</c><00:00:01.500><c> video</c>

00:00:02.400 --> 00:00:02.410 align:start position:0%
primera línea del video
 

00:00:02.410 --> 00:00:05.000 align:start position:0%
primera línea del video
segunda<00:00:03.000><c> línea</c>

00:00:05.000 --> 00:00:05.010 align:start position:0%
segunda línea
`;

const SRT = `1
00:00:01,000 --> 00:00:04,000
Hola &amp; bienvenidos

2
00:01:10,500 --> 00:01:12,000
<i>Otra</i> frase
`;

describe("subtítulos VTT/SRT", () => {
  it("lee marcas de tiempo con horas, minutos y milésimas", () => {
    expect(parseTimestamp("01:02:03.500")).toBe(3723.5);
    expect(parseTimestamp("02:03,250")).toBe(123.25);
  });

  it("conserva cada línea una sola vez en subtítulos automáticos", () => {
    const cues = parseCaptions(ASR_VTT);
    expect(cues.map((c) => c.text)).toEqual(["primera línea del video", "segunda línea"]);
    expect(cues[0].start).toBe(0.18);
    expect(cues[1].start).toBe(2.41);
  });

  it("lee SRT, quita etiquetas y decodifica entidades", () => {
    expect(parseCaptions(SRT).map((c) => c.text)).toEqual(["Hola & bienvenidos", "Otra frase"]);
  });

  it("agrupa en bloques de hasta 60 segundos sin solape", () => {
    const chunks = cuesToChunks(parseCaptions(SRT));
    expect(chunks).toEqual([{ s: 1, e: 4, t: "Hola & bienvenidos" }, { s: 70.5, e: 72, t: "Otra frase" }]);
  });

  it("rechaza archivos sin texto temporizado y tiempos que superan la duración del video", () => {
    expect(prepareCaptions("WEBVTT\n\nNOTE nada", 100)).toEqual({ ok: false, reason: "sin_subtitulos" });
    expect(prepareCaptions("Título del video inventado", 100)).toEqual({ ok: false, reason: "sin_subtitulos" });
    expect(prepareCaptions(SRT, 37)).toEqual({ ok: false, reason: "duracion_no_coincide" });
    const ok = prepareCaptions(SRT, 80);
    expect(ok.ok && ok.chunks.length).toBe(2);
  });

  it("identifica el video solo por un id al inicio del nombre o entre corchetes", () => {
    expect(videoIdFromFileName("FYSpRYOxkZw.es.vtt")).toBe("FYSpRYOxkZw");
    expect(videoIdFromFileName("carpeta/ftjVZQhzDWU.srt")).toBe("ftjVZQhzDWU");
    expect(videoIdFromFileName("Cuarta Jornada [ftjVZQhzDWU].es.vtt")).toBe("ftjVZQhzDWU");
    expect(videoIdFromFileName("subtitulos.vtt")).toBeNull();
  });
});

describe("catálogo de YouTube", () => {
  const video = (over: Record<string, unknown> = {}) => ({
    id: "FYSpRYOxkZw",
    snippet: { channelId: OFFICIAL_CHANNEL_ID, title: "Título", publishedAt: "2026-12-18T23:35:50Z", liveBroadcastContent: "none", thumbnails: { high: { url: "https://i.ytimg.com/x.jpg" } } },
    contentDetails: { duration: "PT37S" },
    statistics: { viewCount: "10" },
    status: { privacyStatus: "public" },
    ...over,
  });

  it("usa la lista de subidas del canal oficial", () => {
    expect(OFFICIAL_UPLOADS_PLAYLIST).toBe("UU070EE8OAX9_drD-InoxTig");
  });

  it("convierte duraciones, incluidas las de más de un día", () => {
    expect(isoDurationToSeconds("PT3H48M20S")).toBe(13700);
    expect(isoDurationToSeconds("P1DT1H")).toBe(90000);
    expect(isoDurationToSeconds("P0D")).toBe(0);
    expect(classifyKind(180)).toBe("short");
    expect(classifyKind(181)).toBe("podcast");
  });

  it("solo acepta videos públicos y terminados del canal oficial", () => {
    expect(toCatalogRow(video())?.kind).toBe("short");
    expect(toCatalogRow(video({ snippet: { ...video().snippet, channelId: "UCotro" } }))).toBeNull();
    expect(toCatalogRow(video({ status: { privacyStatus: "private" } }))).toBeNull();
    expect(toCatalogRow(video({ snippet: { ...video().snippet, liveBroadcastContent: "upcoming" } }))).toBeNull();
    expect(toCatalogRow(video({ contentDetails: { duration: "P0D" } }))).toBeNull();
  });

  it("la sincronización diaria sigue paginando mientras haya videos desconocidos", () => {
    expect(shouldContinueIncremental(1, 0)).toBe(true);
    expect(shouldContinueIncremental(2, 0)).toBe(false);
    expect(shouldContinueIncremental(25, 3)).toBe(true);
  });

  it("nunca marca ausencias con una lista parcial, incompleta o masiva", () => {
    const base = { listingComplete: true, listedCount: 2008, reportedTotal: 2008, catalogAvailable: 1723, confirmedGone: ["a", "b"] };
    expect(availabilityDecision(base).mark).toEqual(["a", "b"]);
    expect(availabilityDecision({ ...base, listingComplete: false })).toEqual({ mark: [], reason: "lista_parcial" });
    expect(availabilityDecision({ ...base, listedCount: 1000 })).toEqual({ mark: [], reason: "lista_incompleta" });
    expect(availabilityDecision({ ...base, listedCount: 0, reportedTotal: null })).toEqual({ mark: [], reason: "lista_vacia" });
    expect(availabilityDecision({ ...base, confirmedGone: Array.from({ length: 35 }, (_, i) => `v${i}`) })).toEqual({ mark: [], reason: "ausencia_masiva" });
  });
});

describe("transcripciones nuevas en /episodios", () => {
  it("lista solo episodios que no están en el archivo estático, del más reciente al más antiguo", () => {
    const rows = [
      { video_id: "aaaaaaaaaaa", title: "Viejo", published_at: "2026-01-01T00:00:00Z", duration_seconds: 3600 },
      { video_id: "bbbbbbbbbbb", title: "Nuevo", published_at: "2026-12-20T00:00:00Z", duration_seconds: 4000 },
      { video_id: "ccccccccccc", title: "Ya publicado", published_at: "2026-12-10T00:00:00Z", duration_seconds: 100 },
      { video_id: "malo", title: "Id inválido", published_at: "2026-12-10T00:00:00Z", duration_seconds: 100 },
    ];
    const out = newTranscriptEntries(rows, (id) => id === "ccccccccccc");
    expect(out.map((e) => e.id)).toEqual(["bbbbbbbbbbb", "aaaaaaaaaaa"]);
  });

  it("convierte bloques guardados en segmentos de texto y tiempo", () => {
    const segments = liveChunksToSegments([
      { start_seconds: "0.18", end_seconds: "29.26", text: "uno dos tres" },
      { start_seconds: 30, end_seconds: 60, text: "cuatro cinco" },
    ]);
    expect(segments).toEqual([[0, "uno dos tres"], [30, "cuatro cinco"]]);
  });

  it("calcula la cobertura sobre videos disponibles", () => {
    expect(coveragePct({ available: 323, with_transcript: 321 })).toBe(99);
    expect(coveragePct({ available: 0, with_transcript: 0 })).toBeNull();
  });
});
