// Construcción pura de los avisos de la medición propia (sin red ni DOM).
// Solo viajan: ruta pública normalizada, host del referente y valores UTM válidos.
import { isPublicRoute, normalizePath } from "./routes";
import { SHARE_NETWORKS, SITE_HOSTS, UTM_VALUE, type ShareNetwork } from "../../supabase/functions/_shared/webSource";

export type CollectPayload =
  | { k: "view"; p: string; r: string; s?: string; m?: string; c?: string; z?: string }
  | { k: "share"; p: string; n: ShareNetwork; z?: string };

/** Zona horaria del dispositivo (p. ej. America/Caracas): solo sirve para estimar el país. */
export const withTimezone = (payload: CollectPayload | null, tz: string | undefined): CollectPayload | null =>
  payload && tz && /^[A-Za-z0-9_+\-/]{1,64}$/.test(tz) ? { ...payload, z: tz } : payload;

/** Global Privacy Control o Do Not Track activos: no se mide. */
export const privacySignal = (nav: { globalPrivacyControl?: boolean; doNotTrack?: string | null } | null | undefined) =>
  !!nav && (nav.globalPrivacyControl === true || nav.doNotTrack === "1");

const hostOf = (url: string): string => {
  try { return new URL(url).hostname.toLowerCase(); } catch { return ""; }
};

export const buildViewPayload = (i: {
  pathname: string; first: boolean; referrer: string; search: string; navigationType?: string;
}): CollectPayload | null => {
  const p = normalizePath(i.pathname);
  if (!isPublicRoute(p)) return null;
  const refHost = hostOf(i.referrer);
  // Entrada = primera vista de la carga, llegada desde fuera y sin recargar ni volver atrás.
  const entry = i.first && !SITE_HOSTS.includes(refHost) && (i.navigationType ?? "navigate") === "navigate";
  if (!entry) return { k: "view", p, r: "-" };
  const out: CollectPayload = { k: "view", p, r: /^[a-z0-9.-]{1,100}$/.test(refHost) ? refHost : "" };
  const q = new URLSearchParams(i.search);
  const pick = (key: string) => {
    const all = q.getAll(key);
    return all.length === 1 && UTM_VALUE.test(all[0]) ? all[0] : undefined;
  };
  const s = pick("utm_source");
  if (s) {
    out.s = s;
    const m = pick("utm_medium"); if (m) out.m = m;
    const c = pick("utm_campaign"); if (c) out.c = c;
  }
  return out;
};

export const buildSharePayload = (pathname: string, network: ShareNetwork): CollectPayload | null => {
  const p = normalizePath(pathname);
  return isPublicRoute(p) && SHARE_NETWORKS.includes(network) ? { k: "share", p, n: network } : null;
};
