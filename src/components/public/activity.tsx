import { getFormatter, getTranslations } from "next-intl/server";
import { DateBlock } from "@/components/public/date-block";
import { NearPicture } from "@/components/public/near-picture";
import { NavLink } from "@/components/public/nav-link";
import { repeatText } from "@/components/public/schedule";
import { SocialIcon } from "@/components/public/social-icon";
import { OccurrenceBadges, pub, When } from "@/components/public/ui";
import { eventPhoto } from "@/lib/hero";
import { shareText, whatsAppShareUrl } from "@/lib/share-text";
import { siteUrl } from "@/lib/site";
import type { DatedEvent } from "@/server/public";

const action = `${pub.pill} flex-auto bg-white sm:flex-none`;

/**
 * Directions, Add to calendar and Share, for the light band. Directions lead to the church unless
 * the activity has its own map link.
 */
export async function ActivityActions({ event, occurrence }: DatedEvent) {
  const [t, format] = await Promise.all([getTranslations("Events"), getFormatter()]);
  const when = format.dateTimeRange(occurrence.start, occurrence.end, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
  const text = shareText({
    title: event.title,
    body: event.details,
    url: siteUrl(`/events/${event.slug}`),
    extra: [occurrence.cancelled && t("cancelled"), when, event.venue].filter(Boolean).join(" · "),
  });
  const directions = (
    <>
      <PinIcon />
      {t("directions")}
    </>
  );
  return (
    <div className="flex flex-wrap gap-3">
      {!occurrence.cancelled && (
        <>
          {event.mapUrl ? (
            <a href={event.mapUrl} rel="noopener" className={action}>
              {directions}
            </a>
          ) : (
            <NavLink href="/church-finder" className={action}>
              {directions}
            </NavLink>
          )}
          <a href={`/events/${event.slug}/ics`} className={action}>
            <CalendarIcon />
            {t("addToCalendar")}
          </a>
        </>
      )}
      <a href={whatsAppShareUrl(text)} rel="noopener" className={action}>
        <SocialIcon name="whatsapp" className="size-6 shrink-0" />
        {t("share")}
        <span className="sr-only"> {t("shareWhere", { title: event.title })}</span>
      </a>
    </div>
  );
}

/** The activity's whole picture, when it has one; a tall poster stays under `maxHeight` (rem). */
export function ActivityPicture({ event, sizes, maxHeight }: Pick<DatedEvent, "event"> & { sizes: string; maxHeight: number }) {
  const photo = eventPhoto(event);
  if (!photo) return null;
  return (
    <div style={{ maxWidth: `${((maxHeight * photo.width) / photo.height).toFixed(2)}rem` }}>
      <NearPicture {...photo} sizes={sizes} className="w-full overflow-hidden rounded-lg bg-azure-100" />
    </div>
  );
}

/** One date in the "Coming up" list; the whole card opens the activity's page. */
export async function ActivityCard({ event, occurrence }: DatedEvent) {
  const repeats = await repeatText(event);
  const photo = eventPhoto(event);
  return (
    <li className={`${pub.linkCard} grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-3 shadow-sm sm:grid-cols-[auto_minmax(0,1fr)_auto] hover:border-azure-300`}>
      <DateBlock date={occurrence.start} />
      <div className="col-start-2 row-span-2 row-start-1">
        {/* azure-700, not azure-500: the lighter blue fails contrast at this size. */}
        <h4 className="break-words text-[17px] font-normal leading-snug sm:text-lg sm:leading-snug">
          <NavLink href={`/events/${event.slug}`} className={`${pub.cardLink} text-azure-700 no-underline`}>
            {event.title}
          </NavLink>
        </h4>
        <p className="mt-0.5">
          <When start={occurrence.start} end={occurrence.end} />
        </p>
        <p className="break-words text-sm text-muted">{[event.venue, event.audience, repeats].filter(Boolean).join(" · ")}</p>
        <div className="mt-1.5 empty:hidden">
          <OccurrenceBadges cancelled={occurrence.cancelled} moved={occurrence.moved} note={occurrence.note} />
        </div>
      </div>
      {/* Under the date on phones, so the text keeps its full width; on the right on wider screens. */}
      {photo && (
        <NearPicture
          {...photo}
          sizes="(min-width: 640px) 80px, 56px"
          className="col-start-1 row-start-2 mt-2 w-14 self-start overflow-hidden rounded border border-line bg-azure-100 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:w-20"
        />
      )}
    </li>
  );
}

const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function PinIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" {...line}>
      <path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" {...line}>
      <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M12 12.5v5M9.5 15h5" />
    </svg>
  );
}
