import type { ReactNode } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import type { AnnouncementCategory } from "@/generated/prisma/enums";
import { NavLink } from "@/components/public/nav-link";
import { NearPicture } from "@/components/public/near-picture";
import { pub, ShareOnWhatsApp } from "@/components/public/ui";
import { uploadedPhoto } from "@/lib/hero";
import { excerpt } from "@/lib/markdown";
import { shareText } from "@/lib/share-text";
import { siteUrl } from "@/lib/site";
import type { getLiveAnnouncements } from "@/server/public";

// Outline icons (24×24), one per category, in the same style as the committees' icons.
const ICONS: Record<AnnouncementCategory, ReactNode> = {
  // Megaphone
  GENERAL: <path d="M4 10v4h3l9 5V5l-9 5zM7 14l1.5 6h3L10 15.7M19 9.5a4 4 0 0 1 0 5" />,
  // Church with a cross
  SERVICES: <path d="M12 2v6M10 4h4M12 8l6 5v8H6v-8zM10 21v-4a2 2 0 0 1 4 0v4" />,
  // People
  YOUTH: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-4 2.5-6 6-6s6 2 6 6M15 5.2a3 3 0 0 1 0 5.6M17 14.5c2.5.7 4 2.5 4 5.5" />
    </>
  ),
  // Open book
  SUNDAY_SCHOOL: <path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2ZM12 6v14" />,
  // Two joined notes
  MUSIC: (
    <>
      <path d="M9 18V6l10-2v12M9 9l10-2" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </>
  ),
  // Candle
  CONDOLENCES: <path d="M9 11h6v10H9zM12 11V8.5M12 8.5c-2-1.2-1.8-3 0-5.5 1.8 2.5 2 4.3 0 5.5ZM6 21h12" />,
};

export function AnnouncementIcon({ category }: { category: AnnouncementCategory }) {
  return (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-azure-100 text-azure-700">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 fill-none stroke-current stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round]">
        {ICONS[category]}
      </svg>
    </span>
  );
}

type Announcement = Awaited<ReturnType<typeof getLiveAnnouncements>>[number];

/**
 * One announcement in a list, with its photo or its category's icon. The whole card opens it;
 * "Share on WhatsApp" stays its own link. `compact` (home page) leaves the photo out, to keep the
 * data budget, and marks pinned ones in text.
 */
export async function AnnouncementCard({ announcement: a, compact = false }: { announcement: Announcement; compact?: boolean }) {
  const [tc, format] = await Promise.all([getTranslations("Content"), getFormatter()]);
  const photo = compact ? null : uploadedPhoto(a);
  const upright = photo !== null && photo.height > photo.width * 0.8; // posters: beside the text on wider screens
  return (
    <li
      className={`${pub.linkCard} shadow-sm hover:border-azure-300 ${photo ? (upright ? "space-y-3 sm:flex sm:gap-5 sm:space-y-0" : "space-y-3") : "flex gap-3"} ${a.pinned ? "border-l-4 border-l-azure-500" : ""}`}
    >
      {photo ? (
        <NearPicture
          {...photo}
          sizes={upright ? "(min-width: 640px) 256px, 100vw" : "(min-width: 768px) 704px, 100vw"}
          className={`w-full overflow-hidden rounded-lg bg-azure-100 ${upright ? "sm:w-64 sm:shrink-0 sm:self-start" : ""}`}
        />
      ) : (
        <AnnouncementIcon category={a.category} />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted">
          {compact && a.pinned && `${tc("pinned")} · `}
          {tc(`categories.${a.category}`)}
          {a.publishAt && ` · ${format.dateTime(a.publishAt, { dateStyle: "medium" })}`}
        </p>
        <h3 className={pub.h3}>
          <NavLink href={`/announcements/${a.slug}`} className={`${pub.cardLink} text-azure-900 no-underline`}>
            {a.title}
          </NavLink>
        </h3>
        <p className="mt-1">{excerpt(a.body, 160)}</p>
        <ShareOnWhatsApp title={a.title} text={shareText({ title: a.title, body: a.body, url: siteUrl(`/announcements/${a.slug}`) })} />
      </div>
    </li>
  );
}
