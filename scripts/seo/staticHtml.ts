// HTML inicial estático por ruta: toma el index.html ya compilado y cambia solo
// título, descripción, canonical, datos estructurados y el contenido de #root.
// La aplicación arranca igual y reemplaza #root al cargar.

export interface StaticPage {
  /** Ruta sin barra final, p. ej. "/episodios/abc". */
  path: string;
  title: string;
  description: string;
  canonical: string;
  ogType?: string;
  jsonLd?: unknown;
  /** HTML ya escapado para dentro de #root. */
  bodyHtml: string;
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const setMeta = (html: string, attr: "name" | "property", key: string, value: string) => {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
  return html.replace(re, (_m, a, b) => `${a}${escapeHtml(value)}${b}`);
};

export const renderStaticPage = (template: string, page: StaticPage) => {
  let html = template.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtml(page.title)}</title>`);
  html = setMeta(html, "name", "title", page.title);
  html = setMeta(html, "name", "description", page.description);
  html = setMeta(html, "property", "og:title", page.title);
  html = setMeta(html, "property", "og:description", page.description);
  html = setMeta(html, "property", "og:url", page.canonical);
  html = setMeta(html, "name", "twitter:title", page.title);
  html = setMeta(html, "name", "twitter:description", page.description);
  if (page.ogType) html = setMeta(html, "property", "og:type", page.ogType);
  // Fuera los datos estructurados y canonical de la portada: cada página lleva los suyos.
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, "");
  html = html.replace(/<link rel="canonical"[^>]*>\s*/g, "");
  const head = [
    `<link rel="canonical" href="${escapeHtml(page.canonical)}" />`,
    page.jsonLd ? `<script type="application/ld+json">${JSON.stringify(page.jsonLd).replace(/</g, "\\u003c")}</script>` : "",
  ].filter(Boolean).join("\n    ");
  html = html.replace("</head>", () => `  ${head}\n  </head>`);
  if (!html.includes('<div id="root"></div>')) throw new Error("index.html sin <div id=\"root\"></div>");
  return html.replace('<div id="root"></div>', () => `<div id="root">${page.bodyHtml}</div>`);
};
