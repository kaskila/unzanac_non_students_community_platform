import { getFormatter, getTranslations } from "next-intl/server";
import type { VideoCategory } from "@/generated/prisma/enums";
import { NavLink } from "@/components/public/nav-link";
import { TapToPlay } from "@/components/public/tap-to-play";
import { pub } from "@/components/public/ui";
import { largeThumbnail, youTubeAppUrl, youTubeEmbedUrl } from "@/lib/video-links";

export type PublicVideo = {
  slug: string;
  source: "YOUTUBE" | "FACEBOOK";
  kind: "VIDEO" | "LIVE" | "PLAYLIST";
  externalId: string;
  title: string;
  category: VideoCategory;
  thumbnailUrl: string | null;
  recordedAt: Date | null;
};

/**
 * The player (YouTube, tap to play) or a link card (Facebook), plus the "open in app" link. Pass
 * appLink={false} when the page shows that link itself, as the featured video on the Media page does.
 */
export async function VideoPlayer({ video, appLink = true }: { video: PublicVideo; appLink?: boolean }) {
  const t = await getTranslations("Watch");
  if (video.source === "FACEBOOK") {
    return (
      <div className={`${pub.card} space-y-2 bg-azure-50`}>
        <p>{t("facebookNote")}</p>
        <a href={video.externalId} rel="noopener" className={pub.primary}>
          {t("watchOnFacebook")}
        </a>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <TapToPlay
        embedUrl={youTubeEmbedUrl(video.kind, video.externalId)}
        thumbnailUrl={video.thumbnailUrl}
        largeThumbnailUrl={largeThumbnail(video.thumbnailUrl)}
        title={video.title}
        playLabel={t("play")}
      />
      {appLink && (
        <a href={youTubeAppUrl(video.kind, video.externalId)} rel="noopener" className="inline-flex min-h-11 items-center">
          {t("openInApp")}
        </a>
      )}
    </div>
  );
}

/**
 * One video in a list; the whole card opens its page. On phones a small picture sits beside the
 * title, so a long list stays short; on wider screens the picture is on top. Without a picture
 * (titles-only mode) the card is text only. `compact` keeps the phone layout at every size.
 * There the picture fills the card's height, cropping its sides a little beside a long title.
 * Long titles are shortened to three lines; the video's own page shows them in full.
 */
export async function VideoCard({ video, showThumbnail, compact = false }: { video: PublicVideo; showThumbnail: boolean; compact?: boolean }) {
  const [tc, format] = await Promise.all([getTranslations("Content"), getFormatter()]);
  return (
    <li
      className={`relative flex overflow-hidden rounded-lg border border-line bg-white shadow-sm hover:border-azure-300 active:bg-azure-50 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-azure-500 ${compact ? "" : "sm:block"}`}
    >
      {showThumbnail && (
        <div className={`relative aspect-video w-32 shrink-0 bg-azure-100 ${compact ? "" : "sm:w-full"}`}>
          {video.thumbnailUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={video.thumbnailUrl} alt="" width={320} height={180} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
          )}
          <span className="absolute inset-0 flex items-center justify-center">
            <span className={`flex size-9 items-center justify-center rounded-full bg-azure-500 text-white ${compact ? "" : "sm:size-12"}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-5 fill-current ${compact ? "" : "sm:size-7"}`}>
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
        </div>
      )}
      <div className={`min-w-0 flex-1 p-3 ${compact ? "" : "sm:p-4"}`}>
        {/* azure-700, not azure-500: the lighter blue fails contrast at this size. */}
        <h3 className="line-clamp-3 break-words text-[17px] font-normal leading-snug text-azure-700 sm:text-lg sm:leading-snug">
          <NavLink href={`/watch/${video.slug}`} className={`${pub.cardLink} no-underline`}>
            {video.title}
          </NavLink>
        </h3>
        <p className="mt-1 text-sm text-muted">
          {tc(`videoCategories.${video.category}`)}
          {video.source === "FACEBOOK" && " · Facebook"}
          {video.recordedAt && ` · ${format.dateTime(video.recordedAt, { dateStyle: "medium" })}`}
        </p>
      </div>
    </li>
  );
}
