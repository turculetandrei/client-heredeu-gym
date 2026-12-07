import { Hero } from "@/components/home/Hero";
import { Story } from "@/components/home/Story";
import { Timeline } from "@/components/home/Timeline";
import { LocationSelector } from "@/components/home/LocationSelector";
import { Why } from "@/components/home/Why";
import { Coaches } from "@/components/home/Coaches";
import { Reviews } from "@/components/home/Reviews";
import { Memberships } from "@/components/home/Memberships";
import { Cta } from "@/components/home/Cta";
import { Gallery } from "@/components/gallery/Gallery";
import { JsonLd, organizationLd } from "@/lib/seo";
import { getI18n } from "@/lib/lang-server";

export default async function Home() {
  const { d, c } = await getI18n();
  const one = c.locations[0];
  const cap = d.gallery.captions;
  return (
    <>
      <JsonLd data={organizationLd()} />
      <Hero />
      <Story />
      <Timeline />
      <LocationSelector />
      <Gallery
        eyebrow={d.gallery.homeEyebrow}
        title={
          <>
            {d.gallery.homeTitle} <span className="text-stone">{d.gallery.homeTitleB}</span>
          </>
        }
        items={[
          { ...one.photos[0], caption: cap[0] },
          { ...one.photos[1], caption: cap[1] },
          { ...one.photos[2], caption: cap[2] },
          { ...c.locations[1].photos[0], caption: cap[3] },
          { ...c.locations[2].photos[0], caption: cap[4] },
        ]}
      />
      <Why />
      <Coaches />
      <Reviews />
      <Memberships />
      <Cta />
    </>
  );
}
