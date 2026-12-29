import { heroImageUrl, RECTOR_SIZE, rectorSrcSet, type BannerPhoto, type HeroFormat } from "@/lib/hero";

// Ministers and youth leaders on the About page (Admin → Leadership).

export const LEADER_TEAMS = ["MINISTERS", "YOUTH"] as const;

/** Portrait copies, 4:5. Two cards share a phone's width, so 240/480px cover most screens. */
export const PORTRAIT_WIDTHS = [240, 480, 720] as const;
export const PORTRAIT_ASPECT = 5 / 4; // height / width

/** "Shephard Liswaniso" → "SL": shown in a circle until there is a photo. Titles are skipped. */
export function initials(name: string): string {
  const words = name.split(/\s+/).filter((w) => w && !/^(rev|pr|priest|deacon|dn|br|sr|mr|mrs|ms|dr)\.?$/i.test(w));
  const picked = words.length > 1 ? [words[0]!, words[words.length - 1]!] : words;
  return picked.map((w) => [...w][0]!.toUpperCase()).join("");
}

export type LeaderPhotoSource = { id: string; name: string; photoVersion: string | null };

/** An uploaded portrait, or the built-in one for the Rector named in the home page welcome. */
export function leaderPhoto(leader: LeaderPhotoSource, rectorName: string): Omit<BannerPhoto, "alt"> | null {
  const { id, photoVersion } = leader;
  if (photoVersion) {
    const srcSet = (format: HeroFormat) => PORTRAIT_WIDTHS.map((w) => `${heroImageUrl(id, photoVersion, w, format)} ${w}w`).join(", ");
    return {
      width: 480,
      height: 480 * PORTRAIT_ASPECT,
      src: heroImageUrl(id, photoVersion, 480),
      srcSet: srcSet("webp"),
      avifSrcSet: srcSet("avif"),
    };
  }
  if (leader.name.trim().toLowerCase() !== rectorName.trim().toLowerCase()) return null;
  return { ...RECTOR_SIZE, src: "/hero/rector-480.webp", srcSet: rectorSrcSet("webp"), avifSrcSet: rectorSrcSet("avif") };
}
