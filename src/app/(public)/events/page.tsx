import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { ActivityActions, ActivityCard, ActivityPicture } from "@/components/public/activity";
import { DateBlock } from "@/components/public/date-block";
import { NavLink } from "@/components/public/nav-link";
import { repeatText, ScheduleList } from "@/components/public/schedule";
import { OccurrenceBadges, PageHeader, pub, When } from "@/components/public/ui";
import { groupByMonth } from "@/lib/activities";
import { getActivities, getRegularSchedule } from "@/server/public";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Events");
  return { title: t("title") };
}

/**
 * The Activities page: what is next, the regular schedule, then dates by month (a list, not a
 * calendar grid: easier on a small screen).
 */
export default async function EventsPage() {
  const [t, format, { next, running, comingUp }, schedule] = await Promise.all([
    getTranslations("Events"),
    getFormatter(),
    getActivities(),
    getRegularSchedule(),
  ]);
  const live = running && next?.event.livestreamUrl;
  const repeats = next && (await repeatText(next.event));

  return (
    <div className={pub.wide}>
      <PageHeader title={t("title")} intro={t("intro")} />
      {!next && comingUp.length === 0 && schedule.length === 0 && <p className="rounded-xl bg-azure-50 p-5">{t("empty")}</p>}

      {next && (
        // azure-500, the usual focus ring, is under 3:1 on azure-50, so this band uses azure-700.
        <section aria-labelledby="next-title" className="rounded-xl bg-azure-50 p-4 sm:p-6 [&_:focus-visible]:outline-azure-700">
          <div className="sm:flex sm:items-start sm:gap-6">
            <div className="min-w-0 flex-1">
              <div className="flex gap-4 sm:gap-6">
                <DateBlock date={next.occurrence.start} large />
                <div className="min-w-0 flex-1">
                  <p className={`inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider ${live ? "text-danger" : "text-azure-700"}`}>
                    <span aria-hidden="true" className={`size-2 rounded-full ${live ? "bg-danger" : "bg-azure-700"}`} />
                    {live ? t("liveNow") : running ? t("happeningNow") : t("nextUp")}
                  </p>
                  <h2 id="next-title" className="mt-1 break-words text-2xl font-medium leading-tight tracking-tight sm:text-3xl">
                    <NavLink href={`/events/${next.event.slug}`} className="text-azure-900 no-underline hover:underline">
                      {next.event.title}
                    </NavLink>
                  </h2>
                  <p className="mt-2 font-semibold">
                    <When start={next.occurrence.start} end={next.occurrence.end} />
                  </p>
                  <p className={`break-words ${pub.muted}`}>{[next.event.venue, next.event.audience, repeats].filter(Boolean).join(" · ")}</p>
                  <div className="mt-1.5 empty:hidden">
                    <OccurrenceBadges cancelled={false} moved={next.occurrence.moved} note={next.occurrence.note} />
                  </div>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {live && (
                  <a href={live} rel="noopener" className={`${pub.primary} max-sm:w-full`}>
                    {t("watchLive")}
                  </a>
                )}
                <ActivityActions {...next} />
              </div>
            </div>
            {/* Below the buttons on phones, so a tall poster never pushes the date and time off the screen. */}
            <div className="mt-5 empty:hidden sm:mt-0 sm:w-56 sm:shrink-0">
              <ActivityPicture event={next.event} sizes="(min-width: 640px) 224px, 100vw" maxHeight={28} />
            </div>
          </div>
        </section>
      )}

      {schedule.length > 0 && (
        <section aria-labelledby="schedule-title" className="pt-10">
          <h2 id="schedule-title" className={`${pub.h2} mb-4`}>
            {t("scheduleTitle")}
          </h2>
          <ScheduleList events={schedule} columns />
        </section>
      )}

      {comingUp.length > 0 && (
        <section aria-labelledby="coming-title" className="pt-10">
          <h2 id="coming-title" className={pub.h2}>
            {t("comingUp")}
          </h2>
          {schedule.length > 0 && <p className={`mt-1 ${pub.muted}`}>{t("comingUpNote")}</p>}
          {groupByMonth(comingUp).map(({ key, items }) => (
            <section key={key} aria-labelledby={`month-${key}`} className="pt-5">
              <h3 id={`month-${key}`} className={`${pub.h3} mb-3`}>
                {format.dateTime(items[0].occurrence.start, { month: "long", year: "numeric" })}
              </h3>
              <ul className="grid gap-3 sm:gap-4 md:grid-cols-2">
                {items.map((item) => (
                  <ActivityCard key={`${item.event.slug}-${item.occurrence.originalStart.toISOString()}`} {...item} />
                ))}
              </ul>
            </section>
          ))}
        </section>
      )}
    </div>
  );
}
