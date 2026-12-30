import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { NavLink } from "@/components/public/nav-link";
import { SocialIcon } from "@/components/public/social-icon";
import { pub } from "@/components/public/ui";
import { VideoCard, VideoPlayer } from "@/components/public/video";
import { shareText, whatsAppShareUrl } from "@/lib/share-text";
import { siteUrl } from "@/lib/site";
import { youTubeAppUrl } from "@/lib/video-links";
import { moreVideos } from "@/lib/watch-view";
import { getPublicVideo, getPublishedVideos } from "@/server/public";

const MORE_VIDEOS = 4;

// The two actions share one row on phones.
const action = `${pub.pill} flex-auto bg-azure-50 sm:flex-none`;

type Props = PageProps<"/watch/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const video = await getPublicVideo((await params).slug);
  return video ? { title: video.title } : {};
}

export default async function VideoPage({ params }: Props) {
  const t = await getTranslations("Content");
  return (
    <div className={pub.wide}>
      <Suspense fallback={<p className="pt-8">{t("loading")}</p>}>
        <Video params={params} />
      </Suspense>
    </div>
  );
}

// The video comes first, so it can be played without scrolling; its title and actions are below it.
async function Video({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const [t, tc, format, video, videos] = await Promise.all([
    getTranslations("Watch"),
    getTranslations("Content"),
    getFormatter(),
    getPublicVideo(slug),
    getPublishedVideos(),
  ]);
  if (!video) notFound();
  const more = moreVideos(videos, video, MORE_VIDEOS);

  return (
    <div className={`pt-4 ${more.length > 0 ? "lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8" : "mx-auto max-w-4xl"}`}>
      <article className="min-w-0">
        <p className="mb-2">
          <NavLink href="/watch" className="inline-flex min-h-11 items-center">
            ← {t("back")}
          </NavLink>
        </p>
        <VideoPlayer video={video} appLink={false} />
        <h1 className="mt-4 break-words text-2xl font-semibold leading-tight tracking-tight text-azure-500 sm:text-3xl">{video.title}</h1>
        <p className={`mt-1 ${pub.muted}`}>
          {tc(`videoCategories.${video.category}`)}
          {video.recordedAt && ` · ${format.dateTime(video.recordedAt, { dateStyle: "long" })}`}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {video.source === "YOUTUBE" && (
            <a href={youTubeAppUrl(video.kind, video.externalId)} rel="noopener" className={action}>
              <SocialIcon name="youtube" className="size-6 shrink-0" />
              {t("openInYouTube")}
            </a>
          )}
          <a href={whatsAppShareUrl(shareText({ title: video.title, url: siteUrl(`/watch/${video.slug}`) }))} rel="noopener" className={action}>
            <SocialIcon name="whatsapp" className="size-6 shrink-0" />
            {t("share")}
            <span className="sr-only"> {t("shareWhere", { title: video.title })}</span>
          </a>
        </div>
        {video.description && <p className="mt-5 whitespace-pre-line break-words">{video.description}</p>}
        {video.committee?.isPublic && (
          <p className="mt-3">
            {t("committee")}{" "}
            <NavLink href={`/committees/${video.committee.slug}`} className="inline-flex min-h-11 items-center">
              {video.committee.name}
            </NavLink>
          </p>
        )}
      </article>
      {more.length > 0 && (
        <aside aria-labelledby="more-title" className="mt-10 lg:mt-0 lg:pt-3">
          <h2 id="more-title" className="mb-4 text-2xl font-medium leading-tight tracking-tight text-azure-500">
            {t("moreTitle")}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {more.map((v) => (
              <VideoCard key={v.slug} video={v} showThumbnail compact />
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
