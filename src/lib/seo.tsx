import { LOCATION_SLUGS, SITE, getContent, pathFor, type Lang, type Location } from "./data";

const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const openingHours = () =>
  getContent("ro").hours.map((h) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: h.dow.map((d) => `https://schema.org/${DAY[d]}`),
    opens: h.open,
    closes: h.close,
  }));

export function gymLd(l: Location, lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "ExerciseGym",
    "@id": `${SITE.url}/${l.slug}#gym`,
    name: l.name,
    url: `${SITE.url}${pathFor(lang, `/${l.slug}`)}`,
    inLanguage: lang,
    description: l.tagline,
    telephone: l.phoneHref,
    image: l.photos[0] ? `${SITE.url}${l.photos[0].src}` : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: l.address.replace(", Oradea", ""),
      addressLocality: "Oradea",
      addressRegion: "Bihor",
      postalCode: l.postal,
      addressCountry: "RO",
    },
    geo: { "@type": "GeoCoordinates", latitude: l.geo.lat, longitude: l.geo.lng },
    openingHoursSpecification: openingHours(),
    parentOrganization: { "@id": `${SITE.url}#org` },
    amenityFeature: l.amenities
      .filter((a) => !a.startsWith("[PLACEHOLDER"))
      .map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
  };
}

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}#org`,
    name: "Heredeu Gold Gym",
    url: SITE.url,
    foundingDate: "2014",
    founder: [{ "@type": "Person", name: "Remus Heredeu" }, { "@type": "Person", name: "Roxana Heredeu" }],
    sameAs: [SITE.facebook, SITE.instagram, SITE.youtube],
    subOrganization: LOCATION_SLUGS.map((s) => ({ "@id": `${SITE.url}/${s}#gym` })),
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
