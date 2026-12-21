/**
 * Perfiles individuales de los conductores (/hosts/<slug>). Módulo sin dependencias de React.
 * Solo datos confirmados por ellos: nombre, alias, web personal, Instagram y la biografía ya publicada en /hosts.
 * Las fuentes externas salen del archivo de prensa (src/data/pressCoverage.ts), con su título y URL tal como figuran.
 */
import { PRESS_LINKS, type PressLink } from "./pressCoverage";

const SITE = "https://www.vacilateesto.com";
const ORG = { "@id": `${SITE}/#organization` };
export interface HostLink { label: string; href: string }
export interface HostProfile {
  slug: string; id: string; name: string; alias: string; firstName: string; website: string; instagram: string;
  jobTitle: string; description: string; biography: string[]; knowsAbout: string[]; formats: HostLink[]; pressMatch: RegExp;
}

const SHARED_FORMATS: HostLink[] = [
  { label: "Vacílate Esto Podcast", href: "/podcast" },
  { label: "Charlas, con invitados", href: "/charlas" },
  { label: "Marketing Edition", href: "/marketing-edition" },
  { label: "Cuentos", href: "/cuentos" },
  { label: "Comiendo", href: "/comiendo" },
  { label: "Metraje", href: "/metraje" },
  { label: "Deportes y Pelotica de Goma", href: "/deportes" },
  { label: "Podcast en la Cumbre", href: "/podcast-en-la-cumbre" },
];

export const HOST_PROFILES: HostProfile[] = [
  {
    slug: "jhon-da-silva", id: `${SITE}/#jhonsnacks`, name: "Jhon Da Silva", alias: "JhonSnacks", firstName: "Jhon",
    website: "https://jhonsnacks.com/", instagram: "https://www.instagram.com/jhonsnacks/",
    jobTitle: "Cofundador y conductor de Vacílate Esto",
    description: "Jhon Da Silva (JhonSnacks) es estratega creativo venezolano, socio director de El Patio Content Studio y cofundador y conductor de Vacílate Esto desde 2020.",
    biography: [
      "Jhon Da Silva, conocido como JhonSnacks, es estratega creativo venezolano y socio director de El Patio Content Studio. Cofundó Vacílate Esto junto a Juan Carlos Martínez en Caracas en 2020 y conduce sus conversaciones sobre cultura, entretenimiento e historias de Venezuela y del mundo.",
      "Su trabajo reúne estrategia, creatividad y producción de contenidos. También participa en Pelotica de Goma y conduce Podcast en la Cumbre junto a JuanSofa.",
    ],
    knowsAbout: ["Estrategia creativa", "Producción de contenidos", "Publicidad", "Entretenimiento"],
    formats: SHARED_FORMATS, pressMatch: /jhon ?snacks|jhon da silva/i,
  },
  {
    slug: "juan-carlos-martinez", id: `${SITE}/#juansofa`, name: "Juan Carlos Martínez", alias: "JuanSofa", firstName: "Juan",
    website: "https://juansofa.com/", instagram: "https://www.instagram.com/juansofa/",
    jobTitle: "Cofundador y conductor de Vacílate Esto",
    description: "Juan Carlos Martínez (JuanSofa) es publicista y creador de contenido venezolano, cofundador de El Patio Content Studio y cofundador y conductor de Vacílate Esto desde 2020.",
    biography: [
      "Juan Carlos Martínez, conocido como JuanSofa, es publicista y creador de contenido venezolano. Cofundó El Sofá Agencia Interactiva en 2007 y El Patio Content Studio en 2018 junto a Jhon Da Silva. En 2020 ambos crearon Vacílate Esto en Caracas.",
      "Es cocreador y conductor del proyecto, participa en Pelotica de Goma y conduce Podcast en la Cumbre. En su trabajo personal aborda cine, tecnología, innovación y cultura pop.",
    ],
    knowsAbout: ["Publicidad", "Cine", "Tecnología", "Innovación", "Cultura pop"],
    formats: SHARED_FORMATS, pressMatch: /juan ?sof[aá]|juan carlos mart[ií]nez/i,
  },
];

export const hostPath = (slug: string) => `/hosts/${slug}`;
export const hostBySlug = (slug: string) => HOST_PROFILES.find((h) => h.slug === slug);
export const hostTitle = (h: HostProfile) => `${h.name} (${h.alias}) | Conductor de Vacílate Esto`;
/** Enlaces del archivo de prensa cuyo título o contexto nombra a la persona. */
export const hostPress = (h: HostProfile): PressLink[] => PRESS_LINKS.filter((l) => h.pressMatch.test(`${l.title} ${l.context ?? ""}`));
export const HOST_SITE_SOURCES: HostLink[] = [
  { label: "Historia de Vacílate Esto: cronología documentada", href: "/historia" },
  { label: "Sala de prensa: cobertura en medios", href: "/prensa" },
  { label: "Premios y reconocimientos", href: "/premios" },
];

export const hostJsonLd = (h: HostProfile) => {
  const url = `${SITE}${hostPath(h.slug)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage", "@id": `${url}#pagina`, url, name: hostTitle(h), description: h.description, inLanguage: "es-VE",
        mainEntity: { "@id": h.id }, publisher: ORG,
      },
      {
        "@type": "Person", "@id": h.id, name: h.name, alternateName: h.alias, url: h.website, mainEntityOfPage: url,
        description: h.description, jobTitle: h.jobTitle, nationality: { "@type": "Country", name: "Venezuela" },
        sameAs: [h.website, h.instagram], knowsAbout: h.knowsAbout, worksFor: ORG,
        subjectOf: hostPress(h).map((l) => ({ "@type": "Article", headline: l.title, url: l.url })),
      },
      { "@type": "Organization", "@id": ORG["@id"], name: "Vacílate Esto", url: `${SITE}/`, foundingDate: "2020",
        founder: HOST_PROFILES.map((p) => ({ "@id": p.id })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Hosts", item: `${SITE}/hosts` },
        { "@type": "ListItem", position: 3, name: h.name, item: url },
      ] },
    ],
  };
};
