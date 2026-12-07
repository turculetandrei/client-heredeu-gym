import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCATION_SLUGS, getLocation, pathFor } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { getI18n } from "@/lib/lang-server";
import { JsonLd, gymLd } from "@/lib/seo";
import { PhotoHero } from "@/components/location/PhotoHero";
import { Corridor } from "@/components/location/Corridor";
import { TowerHero } from "@/components/location/TowerHero";
import { Floors } from "@/components/location/Floors";
import { Intro, Zones, Amenities } from "@/components/location/Details";
import { Visit } from "@/components/location/Visit";
import { NextLocation } from "@/components/location/NextLocation";
import { Gallery } from "@/components/gallery/Gallery";

export function generateStaticParams() {
  return LOCATION_SLUGS.map((location) => ({ location }));
}

type Params = { params: Promise<{ lang: string; location: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang: l, location } = await params;
  const lang = l === "en" ? "en" : "ro";
  const loc = getLocation(lang, location);
  if (!loc) return {};
  const d = getDict(lang);
  const description = d.meta.locDescription(loc.name, loc.address, loc.tagline);
  return {
    title: `${loc.short} · ${loc.address.replace(", Oradea", "")}`,
    description,
    alternates: {
      canonical: pathFor(lang, `/${loc.slug}`),
      languages: { ro: `/${loc.slug}`, en: `/en/${loc.slug}` },
    },
    openGraph: { title: `${loc.name} · Oradea`, description, images: loc.photos[0] ? [loc.photos[0].src] : undefined },
  };
}

export default async function LocationPage({ params }: Params) {
  const { location } = await params;
  const { lang, d } = await getI18n();
  const loc = getLocation(lang, location);
  if (!loc) notFound();

  const gallery = loc.photos.length
    ? loc.photos.map((p, i) => ({ ...p, caption: d.gallery.locCaptions[loc.slug]?.[i] ?? "" }))
    : [1, 2, 3, 4].map((n) => ({ alt: "", caption: `${loc.short} · ${d.gallery.frame} ${n}`, placeholder: d.gallery.phPro(loc.short) }));

  return (
    <div style={{ ["--accent" as string]: loc.accent, ["--accent-deep" as string]: loc.accentDeep }}>
      <JsonLd data={gymLd(loc, lang)} />
      {loc.slug === "gold-gym" && <PhotoHero loc={loc} />}
      {loc.slug === "gold-gym-two" && <Corridor loc={loc} />}
      {loc.slug === "gold-gym-three" && (
        <>
          <TowerHero loc={loc} />
          <Floors accent={loc.accent} />
        </>
      )}
      <Intro loc={"introLong" in loc && loc.introLong ? { ...loc, intro: loc.introLong } : loc} />
      <Zones loc={loc} />
      <Gallery eyebrow={`${d.gallery.eyebrow} · ${loc.short}`} title={<>{d.gallery.title}</>} items={gallery} accent={loc.accent} />
      <Amenities loc={loc} />
      <Visit loc={loc} />
      <NextLocation current={loc.slug} />
    </div>
  );
}
