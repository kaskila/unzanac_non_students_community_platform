import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { MaterialCard } from "@/components/public/material-card";
import { NavLink } from "@/components/public/nav-link";
import { SocialIcon } from "@/components/public/social-icon";
import { PageHeader, pub } from "@/components/public/ui";
import { VideoCard, VideoPlayer } from "@/components/public/video";
import { youTubeAppUrl } from "@/lib/video-links";
import { parseWatchView, watchHref } from "@/lib/watch-view";
import { getHomeVideo, getPublicMaterials, getPublishedVideos } from "@/server/public";

const FIRST_VIDEOS = 9; // three full rows on a computer
const NEWEST_MATERIALS = 6;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Watch");
  return { title: t("title") };
}

type Props = PageProps<"/watch">;

// The Media page: a featured video, all videos by category, then books and downloads.
// Only the video list depends on the address, so everything else is prerendered.
export default async function WatchPage({ searchParams }: Props) {
  const [t, tc, format, featured, materials, videos] = await Promise.all([
    getTranslations("Watch"),
    getTranslations("Content"),
    getFormatter(),
    getHomeVideo(),
    getPublicMaterials(),
    getPublishedVideos(),
  ]);

  return (
    <div className={pub.wide}>
      <PageHeader title={t("title")} intro={t("intro")} />
      {/* Shortcuts down the page, so they look like chips rather than action buttons. */}
      <nav aria-label={t("jumpLabel")} className="mb-8 flex flex-wrap gap-2 sm:mb-10 sm:gap-3">
        <JumpLink href="#videos" label={t("videosTitle")} count={videos.length} icon={<PlayIcon />} />
        <JumpLink href="#downloads" label={t("downloadsTitle")} count={materials.length} icon={<BookIcon />} />
      </nav>

      {featured && (
        <section
          aria-labelledby="featured-title"
          className="grid grid-cols-1 gap-6 rounded-xl bg-azure-50 p-4 text-ink sm:p-6 md:grid-cols-[3fr_2fr] md:items-center md:gap-10 [&_:focus-visible]:outline-azure-700"
        >
          {/* azure-500, the usual focus ring, is under 3:1 on azure-50, so this band uses azure-700. */}
          <div className="min-w-0 overflow-hidden rounded-lg shadow-lg shadow-azure-900/15">
            <VideoPlayer video={featured} appLink={false} />
          </div>
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-azure-700">
              <span aria-hidden="true" className="size-2 rounded-full bg-azure-700" />
              {featured.featured ? t("featured") : t("newest")}
            </p>
            <h2 id="featured-title" className="mt-2 break-words text-2xl font-medium leading-tight tracking-tight sm:text-3xl">
              <NavLink href={`/watch/${featured.slug}`} className="text-azure-900 no-underline hover:underline">
                {featured.title}
              </NavLink>
            </h2>
            <p className={`mt-2 ${pub.muted}`}>
              {tc(`videoCategories.${featured.category}`)}
              {featured.recordedAt && ` · ${format.dateTime(featured.recordedAt, { dateStyle: "long" })}`}
            </p>
            {featured.description && <p className="mt-3 line-clamp-3 whitespace-pre-line">{featured.description}</p>}
            {/* No "Watch now" here: Play on the picture is the main action. */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              {featured.source === "YOUTUBE" && (
                <a href={youTubeAppUrl(featured.kind, featured.externalId)} rel="noopener" className={`${pub.pill} bg-white`}>
                  <SocialIcon name="youtube" className="size-6 shrink-0" />
                  {t("openInYouTube")}
                </a>
              )}
              <a href="#videos" className="inline-flex min-h-11 items-center gap-1 font-semibold">
                {t("seeAllVideos")} <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </section>
      )}

      <section id="videos" aria-labelledby="videos-title" className="scroll-mt-4 pt-10">
        <h2 id="videos-title" className={pub.h2}>
          {t("videosTitle")}
        </h2>
        <p className={`mb-4 mt-1 ${pub.muted}`}>{t("dataNote")}</p>
        {/* Always rendered, even with no videos: a build that never read searchParams would make the
            route fully static, and the filters would not work once videos are published. */}
        <Suspense fallback={<p>{t("loading")}</p>}>
          <VideoList searchParams={searchParams} />
        </Suspense>
      </section>

      <section id="downloads" aria-labelledby="downloads-title" className="scroll-mt-4 pt-12">
        <h2 id="downloads-title" className={pub.h2}>
          {t("downloadsTitle")}
        </h2>
        {materials.length === 0 ? (
          <p className="mt-4 rounded-xl bg-azure-50 p-5">{t("downloadsEmpty")}</p>
        ) : (
          <>
            <p className={`mb-4 mt-1 ${pub.muted}`}>{t("downloadsIntro")}</p>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {materials.slice(0, NEWEST_MATERIALS).map((m) => (
                <MaterialCard key={m.slug} material={m} />
              ))}
            </ul>
            <NavLink href="/resources" className={`mt-4 ${pub.secondary}`}>
              {t("allDownloads")}
            </NavLink>
          </>
        )}
      </section>
    </div>
  );
}

function JumpLink({ href, label, count, icon }: { href: string; label: string; count: number; icon: ReactNode }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-azure-50 px-3 font-semibold text-azure-900 no-underline hover:bg-azure-100 sm:px-4"
    >
      {icon}
      {label}
      {/* Phones show only the icon and the name, so both links fit on one row. */}
      {count > 0 && <span className="max-sm:hidden rounded-full bg-white px-2 text-sm text-azure-700">{count}</span>}
      <span aria-hidden="true" className="max-sm:hidden">
        ↓
      </span>
    </a>
  );
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2v-1.5ZM4 19.5A2 2 0 0 1 6 18h13" />
    </svg>
  );
}

async function VideoList({ searchParams }: Pick<Props, "searchParams">) {
  const [params, t, tc, videos] = await Promise.all([
    searchParams,
    getTranslations("Watch"),
    getTranslations("Content"),
    getPublishedVideos(),
  ]);
  if (videos.length === 0) return <p className="rounded-xl bg-azure-50 p-5">{t("empty")}</p>;

  const view = parseWatchView(params);
  const categories = [...new Set(videos.map((v) => v.category))];
  const matching = view.category ? videos.filter((v) => v.category === view.category) : videos;
  const shown = view.all ? matching : matching.slice(0, FIRST_VIDEOS);

  return (
    <>
      {/* Plain links, so filtering works without JavaScript and a filtered list can be shared. */}
      {(categories.length > 1 || view.category) && (
        <nav aria-label={t("categoriesLabel")} className="mb-2">
          <ul className="flex flex-wrap gap-2">
            {[null, ...categories].map((category) => {
              const current = category === view.category;
              return (
                <li key={category ?? "all"}>
                  <NavLink
                    href={watchHref({ ...view, category, all: false })}
                    aria-current={current ? "true" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full border-2 border-azure-700 px-4 font-semibold no-underline ${
                      current ? "bg-azure-700 text-white" : "bg-white text-azure-700 hover:bg-azure-50"
                    }`}
                  >
                    {category ? tc(`videoCategories.${category}`) : t("allCategories")}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
      <p className="mb-3">
        {/* Titles-only mode skips the thumbnails, for visitors saving mobile data. */}
        <NavLink href={watchHref({ ...view, titlesOnly: !view.titlesOnly })} className="inline-flex min-h-11 items-center">
          {view.titlesOnly ? t("showThumbnails") : t("titlesOnly")}
        </NavLink>
      </p>
      {shown.length === 0 ? (
        <p className="rounded-xl bg-azure-50 p-5">{t("emptyCategory")}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {shown.map((video) => (
            <VideoCard key={video.slug} video={video} showThumbnail={!view.titlesOnly} />
          ))}
        </ul>
      )}
      {shown.length < matching.length && (
        <NavLink href={watchHref({ ...view, all: true })} scroll={false} className={`mt-4 ${pub.secondary}`}>
          {t("showAll", { count: matching.length })}
        </NavLink>
      )}
    </>
  );
}
