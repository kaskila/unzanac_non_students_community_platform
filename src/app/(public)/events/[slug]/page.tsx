import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ActivityActions, ActivityPicture } from "@/components/public/activity";
import { DateBlock } from "@/components/public/date-block";
import { NavLink } from "@/components/public/nav-link";
import { repeatText } from "@/components/public/schedule";
import { OccurrenceBadges, Prose, pub, When } from "@/components/public/ui";
import { VideoCard } from "@/components/public/video";
import { excerpt } from "@/lib/markdown";
import { getEventVideos, getPublicEvent } from "@/server/public";

const NEXT_DATES = 6;
const h2 = "text-2xl font-medium leading-tight tracking-tight text-azure-500";

type Props = PageProps<"/events/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getPublicEvent((await params).slug);
  if (!data) return {};
  return { title: data.event.title, description: data.event.details ? excerpt(data.event.details, 160) : data.event.venue };
}

export default async function EventPage({ params }: Props) {
  const t = await getTranslations("Content");
  return (
    <div className={pub.wide}>
      <Suspense fallback={<p className="pt-8">{t("loading")}</p>}>
        <EventDetail params={params} />
      </Suspense>
    </div>
  );
}

async function EventDetail({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const [t, data, videos] = await Promise.all([getTranslations("Events"), getPublicEvent(slug), getEventVideos(slug)]);
  if (!data) notFound();

  const { event, upcoming, last, running } = data;
  // The next date that goes ahead; if every date is cancelled, the first one, marked as cancelled.
  const next = upcoming.find((o) => !o.cancelled) ?? upcoming[0];
  const shown = next ?? last;
  const live = running && event.livestreamUrl;
  const repeats = await repeatText(event);

  return (
    <article className="mx-auto max-w-4xl pt-4">
      <p className="mb-2">
        <NavLink href="/events" className="inline-flex min-h-11 items-center">
          ← {t("back")}
        </NavLink>
      </p>
      <h1 className="break-words text-3xl font-medium leading-tight tracking-tight text-azure-500 sm:text-4xl">{event.title}</h1>
      {repeats && <p className={`mt-1 ${pub.muted}`}>{repeats}</p>}

      {/* azure-500, the usual focus ring, is under 3:1 on azure-50, so this band uses azure-700. */}
      <div className="mt-5 rounded-xl bg-azure-50 p-4 sm:p-6 [&_:focus-visible]:outline-azure-700">
        <div className="flex gap-4 sm:gap-6">
          {shown && <DateBlock date={shown.start} large />}
          <dl className="min-w-0 flex-1 space-y-2">
            <div>
              <dt className={`text-sm font-semibold ${live ? "text-danger" : "text-azure-700"}`}>
                {live ? t("liveNow") : running ? t("happeningNow") : next && event.rrule ? t("nextDate") : t("when")}
              </dt>
              <dd className="font-semibold">
                {shown && <When start={shown.start} end={shown.end} />}
                {next && <OccurrenceBadges cancelled={next.cancelled} moved={next.moved} note={next.note} />}
                {!next && <p className="font-normal text-muted">{last ? t("past") : t("noUpcoming")}</p>}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-azure-700">{t("venue")}</dt>
              <dd className="break-words">{event.venue}</dd>
            </div>
            {event.audience && (
              <div>
                <dt className="text-sm font-semibold text-azure-700">{t("audience")}</dt>
                <dd className="break-words">{event.audience}</dd>
              </div>
            )}
          </dl>
        </div>
        {next && (
          <div className="mt-5 space-y-3">
            {live && (
              <a href={live} rel="noopener" className={`${pub.primary} max-sm:w-full`}>
                {t("watchLive")}
              </a>
            )}
            <ActivityActions event={event} occurrence={next} />
          </div>
        )}
      </div>

      <div className="mt-6 empty:hidden">
        <ActivityPicture event={event} sizes="(min-width: 928px) 896px, 100vw" maxHeight={45} />
      </div>
      {event.details && <Prose source={event.details} className="mt-6 break-words" />}
      {event.committee?.isPublic && (
        <p className="mt-4">
          {t("committee")}:{" "}
          <NavLink href={`/committees/${event.committee.slug}`} className="inline-flex min-h-11 items-center">
            {event.committee.name}
          </NavLink>
        </p>
      )}

      {event.rrule && upcoming.length > 1 && (
        <section aria-labelledby="dates-title" className="pt-8">
          <h2 id="dates-title" className={`${h2} mb-3`}>
            {t("nextDates")}
          </h2>
          <ul className="divide-y divide-line rounded-lg border border-line">
            {upcoming.slice(0, NEXT_DATES).map((o) => (
              <li key={o.originalStart.toISOString()} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                <When start={o.start} end={o.end} />
                <OccurrenceBadges cancelled={o.cancelled} moved={o.moved} note={o.note} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {videos.length > 0 && (
        <section aria-labelledby="videos-title" className="pt-8">
          <h2 id="videos-title" className={`${h2} mb-3`}>
            {t("videos")}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {videos.map((video) => (
              <VideoCard key={video.slug} video={video} showThumbnail compact />
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
