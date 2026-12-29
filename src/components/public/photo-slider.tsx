import { getTranslations } from "next-intl/server";
import { HeroCarousel } from "@/components/public/hero-carousel";
import { heroImageUrl, heroSrcSet, type CarouselSlide } from "@/lib/hero";

type Uploaded = { id: string; alt: string; version: string };

/** The photo slider at the top of the home and About pages: uploaded photos, or the built-in ones until there are any. */
export async function PhotoSlider({ uploaded, builtIn }: { uploaded: Uploaded[]; builtIn: CarouselSlide[] }) {
  const t = await getTranslations("Home");
  const slides: CarouselSlide[] = uploaded.length
    ? uploaded.map((s) => ({
        id: s.id,
        alt: s.alt,
        src: heroImageUrl(s.id, s.version, 960),
        srcSet: heroSrcSet(s.id, s.version),
        avifSrcSet: heroSrcSet(s.id, s.version, "avif"),
      }))
    : builtIn;
  if (slides.length === 0) return null;
  return (
    <HeroCarousel
      slides={slides}
      labels={{
        region: t("photos"),
        previous: t("previousPhoto"),
        next: t("nextPhoto"),
        slide: t("photoOf", { n: "{n}", count: "{count}" }),
        pause: t("pausePhotos"),
        play: t("playPhotos"),
      }}
    />
  );
}
