/** Rutas de formatos y perfiles, sin datos: el enrutador las usa sin cargar el contenido de cada página.
 * Deben coincidir con FORMAT_PAGES (formats.ts) y HOST_PROFILES (hosts.ts); lo comprueba tests/formats.test.ts. */
export const FORMAT_SLUGS = ["podcast", "charlas", "marketing-edition", "cuentos", "comiendo", "metraje", "deportes", "investigaciones"] as const;
export const HOST_SLUGS = ["jhon-da-silva", "juan-carlos-martinez"] as const;
