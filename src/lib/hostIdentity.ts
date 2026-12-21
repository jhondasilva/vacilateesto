import { SITE } from "./seo";

// Reuse the existing site identifiers across public editorial pages.
export const HOST_PEOPLE = [
  {
    "@type": "Person",
    "@id": `${SITE}/#jhonsnacks`,
    name: "Jhon Da Silva",
    alternateName: "JhonSnacks",
    url: "https://jhonsnacks.com/",
    mainEntityOfPage: `${SITE}/hosts/jhon-da-silva`,
    sameAs: ["https://jhonsnacks.com/", "https://www.instagram.com/jhonsnacks/"],
    jobTitle: "Cofundador y conductor de Vacílate Esto",
    worksFor: { "@id": `${SITE}/#organization` },
  },
  {
    "@type": "Person",
    "@id": `${SITE}/#juansofa`,
    name: "Juan Carlos Martínez",
    alternateName: "JuanSofa",
    url: "https://juansofa.com/",
    mainEntityOfPage: `${SITE}/hosts/juan-carlos-martinez`,
    sameAs: ["https://juansofa.com/", "https://www.instagram.com/juansofa/"],
    jobTitle: "Cofundador y conductor de Vacílate Esto",
    worksFor: { "@id": `${SITE}/#organization` },
  },
];

export const HOST_REFERENCES = HOST_PEOPLE.map((person) => ({ "@id": person["@id"] }));
export const HOST_ORGANIZATIONS = [
  {
    "@type": "Organization",
    "@id": `${SITE}/#organization`,
    name: "Vacílate Esto",
    url: `${SITE}/`,
    foundingDate: "2020",
    foundingLocation: { "@type": "Place", name: "Caracas, Venezuela" },
    founder: HOST_REFERENCES,
    parentOrganization: { "@id": "https://elpatiocontent.com/#organization" },
  },
  {
    "@type": "Organization",
    "@id": "https://elpatiocontent.com/#organization",
    name: "El Patio Content Studio",
    url: "https://elpatiocontent.com",
  },
];

export const hostsIdentitySchema = {
  "@context": "https://schema.org",
  "@graph": [
    ...HOST_PEOPLE,
    ...HOST_ORGANIZATIONS,
    {
      "@type": "PodcastSeries",
      "@id": `${SITE}/#podcast`,
      name: "Vacílate Esto",
      url: `${SITE}/`,
      description: "Podcast venezolano creado en Caracas en 2020 por Jhon Da Silva y Juan Carlos Martínez, producido por El Patio Content Studio.",
      inLanguage: "es-VE",
      creator: HOST_REFERENCES,
      publisher: { "@id": `${SITE}/#organization` },
      producer: { "@id": "https://elpatiocontent.com/#organization" },
      audience: { "@type": "PeopleAudience", suggestedMinAge: 25 },
    },
  ],
};