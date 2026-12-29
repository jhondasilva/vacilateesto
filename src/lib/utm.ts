// Enlaces con UTM para difusión externa. Nunca se usan en enlaces dentro del sitio:
// un UTM interno borraría la fuente real de la visita.
import { isPublicRoute, normalizePath } from "./routes";
import { SITE_ORIGIN, UTM_VALUE, type ShareNetwork } from "../../supabase/functions/_shared/webSource";

/** Convierte texto libre a un valor UTM válido para GA4, Metricool y la medición propia. */
export const utmSlug = (raw: string) =>
  raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()
    .replace(/[^a-z0-9._-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 100);

export type UtmInput = { path: string; source: string; medium: string; campaign: string; content?: string };
export type UtmResult = { ok: true; url: string } | { ok: false; error: string };

export const buildUtmUrl = (i: UtmInput): UtmResult => {
  let path = i.path.trim();
  if (/^https?:\/\//i.test(path)) {
    try {
      const u = new URL(path);
      if (u.origin !== SITE_ORIGIN && u.origin !== "https://vacilateesto.com") return { ok: false, error: "El enlace debe ser de vacilateesto.com." };
      if (u.search || u.hash) return { ok: false, error: "Pega la dirección sin parámetros ni ancla." };
      path = u.pathname;
    } catch {
      return { ok: false, error: "La dirección no es válida." };
    }
  }
  if (!path.startsWith("/")) path = `/${path}`;
  path = normalizePath(path);
  if (!isPublicRoute(path)) return { ok: false, error: "Esa página no es una ruta pública del sitio." };
  const source = utmSlug(i.source), medium = utmSlug(i.medium), campaign = utmSlug(i.campaign);
  const content = i.content ? utmSlug(i.content) : "";
  if (!source || !medium || !campaign) return { ok: false, error: "Fuente, medio y campaña son obligatorios." };
  if (![source, medium, campaign].every((v) => UTM_VALUE.test(v))) return { ok: false, error: "Usa solo letras, números, punto, guion y guion bajo." };
  const q = new URLSearchParams({ utm_source: source, utm_medium: medium, utm_campaign: campaign });
  if (content) q.set("utm_content", content);
  return { ok: true, url: `${SITE_ORIGIN}${path === "/" ? "/" : path}?${q}` };
};

export const SHARE_CAMPAIGN = "blog_compartir";
export const SHARE_LABEL: Record<ShareNetwork, string> = {
  whatsapp: "WhatsApp", x: "X", facebook: "Facebook", linkedin: "LinkedIn", telegram: "Telegram", enlace: "Copiar enlace",
};

/** Dirección del artículo que viaja en lo compartido, etiquetada con la red. */
export const sharedArticleUrl = (canonicalPath: string, network: ShareNetwork) =>
  `${SITE_ORIGIN}${normalizePath(canonicalPath)}?${new URLSearchParams({
    utm_source: network, utm_medium: network === "enlace" ? "compartir" : "social", utm_campaign: SHARE_CAMPAIGN,
  })}`;

/** Enlace de la red para compartir; «enlace» no abre nada (se copia). */
export const shareHref = (network: Exclude<ShareNetwork, "enlace">, canonicalPath: string, title: string) => {
  const url = encodeURIComponent(sharedArticleUrl(canonicalPath, network));
  const text = encodeURIComponent(title);
  switch (network) {
    case "whatsapp": return `https://api.whatsapp.com/send?text=${text}%20${url}`;
    case "x": return `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
    case "facebook": return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    case "linkedin": return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    case "telegram": return `https://t.me/share/url?url=${url}&text=${text}`;
  }
};
