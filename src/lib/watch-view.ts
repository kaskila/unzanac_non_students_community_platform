import { VideoCategory } from "@/generated/prisma/enums";

// What the Media page's video list shows, read from its address: /watch?category=YOUTH&view=titles&all=1

export type WatchView = { category: VideoCategory | null; titlesOnly: boolean; all: boolean };

type Params = Record<string, string | string[] | undefined>;

/** Unknown values are ignored, so an old or mistyped link still shows the page. */
export function parseWatchView(params: Params): WatchView {
  const category = Object.values(VideoCategory).find((c) => c === params.category) ?? null;
  return { category, titlesOnly: params.view === "titles", all: params.all === "1" };
}

/** What to watch after a video: the same category first, then the rest, keeping the list's order. */
export function moreVideos<T extends { slug: string; category: VideoCategory }>(videos: readonly T[], current: T, count: number): T[] {
  const others = videos.filter((v) => v.slug !== current.slug);
  const same = others.filter((v) => v.category === current.category);
  return [...same, ...others.filter((v) => v.category !== current.category)].slice(0, count);
}

/** The address for a view. It ends in #videos so the visitor stays at the list, not the top of the page. */
export function watchHref({ category, titlesOnly, all }: WatchView): string {
  const query = new URLSearchParams();
  if (category) query.set("category", category);
  if (titlesOnly) query.set("view", "titles");
  if (all) query.set("all", "1");
  const search = query.toString();
  return `/watch${search ? `?${search}` : ""}#videos`;
}
