import { Suspense, type ReactNode } from "react";
import { NavLink } from "@/components/public/nav-link";
import { getFormatter, getTranslations } from "next-intl/server";
import { LoadingText, Skeleton, SkeletonRows } from "@/components/admin/skeleton";
import { ui } from "@/components/admin/ui";
import { AnnouncementIcon } from "@/components/public/announcement-card";
import { DateBlock } from "@/components/public/date-block";
import { When } from "@/components/public/ui";
import { dayPart, endPhrase } from "@/lib/dates";
import { uploadedPhoto } from "@/lib/hero";
import { can, type Actor } from "@/server/policy";
import { getNextService } from "@/server/public";
import {
  attentionItems,
  comingDates,
  contentCounts,
  liveAnnouncements,
  QUIET_DAYS,
  recentActivity,
  type AttentionItem,
} from "@/server/services/dashboard";
import { requireActor } from "@/server/session";
import { ADMIN_ICONS } from "./admin-icons";

// Dashboard: a brand-Azure band like the public menu bar, then what needs doing, what is on the
// website, what is coming up and who changed what.
export default async function DashboardPage() {
  const actor = await requireActor();
  const now = new Date();
  const [t, format] = await Promise.all([getTranslations("Admin.dashboard"), getFormatter()]);
  const canManage = can(actor, "content.manage");
  const counts = contentCounts(now);

  return (
    <div className="space-y-6 wrap-anywhere">
      {/* White on brand Azure is 3.27:1: text straight on it stays at 18.7px bold or larger. */}
      <section className="grid gap-5 rounded-xl bg-azure-500 p-5 text-white sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-8">
        <div className="min-w-0">
          <p className="text-[18.7px] font-bold">
            {format.dateTime(now, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h1 className="mt-1 font-heading text-[1.75rem] font-bold leading-tight tracking-tight sm:text-[2rem]">
            {t("welcome", { part: dayPart(now), name: actor.name })}
          </h1>
          {canManage && (
            <p className="mt-5 flex flex-wrap gap-3">
              <NavLink
                href="/admin/announcements/new"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-white px-5 font-semibold text-azure-900 no-underline hover:bg-azure-100 focus-visible:outline-white"
              >
                {t("newAnnouncement")}
              </NavLink>
              <NavLink
                href="/admin/events/new"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-azure-900 px-5 font-semibold text-white no-underline hover:bg-azure-700 focus-visible:outline-white"
              >
                {t("newEvent")}
              </NavLink>
            </p>
          )}
        </div>
        {canManage && (
          <Suspense fallback={<span aria-hidden="true" className="block h-28 rounded-lg bg-white/25 lg:w-72" />}>
            <NextService />
          </Suspense>
        )}
      </section>

      {canManage && (
        <ul aria-label={t("stats.label")} className="grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-3 sm:gap-4">
          <Stat href="/admin/announcements" count={counts.announcements} label={t("stats.announcements")} />
          <Stat href="/admin/events" count={counts.dates} label={t("stats.dates")} />
          <Stat href="/admin/committees" count={counts.committees} label={t("stats.committees")} />
          <Stat href="/admin/media" count={counts.videos} label={t("stats.videos")} />
        </ul>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        {canManage && (
          <div className="min-w-0 space-y-6">
            <Panel id="attention-title" title={t("attention.title")}>
              <AttentionList actor={actor} now={now} />
            </Panel>
            <Panel id="live-title" title={t("live.title")} more={{ href: "/admin/announcements", label: t("live.all") }}>
              <LiveList now={now} />
            </Panel>
          </div>
        )}

        <div className="min-w-0 space-y-6">
          {canManage && (
            <Panel id="coming-title" title={t("coming.title")} more={{ href: "/admin/events", label: t("coming.all") }}>
              <ComingList />
            </Panel>
          )}
          {can(actor, "audit.view") && (
            <Panel id="activity-title" title={t("activity.title")} more={{ href: "/admin/audit", label: t("activity.all") }}>
              <ActivityList now={now} />
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

async function NextService() {
  const [t, next] = await Promise.all([getTranslations("Admin.dashboard"), getNextService()]);
  if (!next) return null;
  return (
    <div className="flex gap-4 rounded-lg bg-white p-4 text-ink lg:max-w-sm">
      <DateBlock date={next.occurrence.start} large />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-azure-700">{t("nextService")}</p>
        <p className="font-bold">
          <NavLink href={`/admin/events/${next.event.id}`} className="text-azure-900 no-underline hover:underline">
            {next.event.title}
          </NavLink>
        </p>
        <p className="text-sm">
          <When start={next.occurrence.start} end={next.occurrence.end} />
        </p>
        <p className="text-sm text-muted">{next.event.venue}</p>
      </div>
    </div>
  );
}

async function AttentionList({ actor, now }: { actor: Actor; now: Date }) {
  const [t, items] = await Promise.all([getTranslations("Admin.dashboard"), attentionItems(actor, now)]);
  return items.length === 0 ? (
    <p className="text-success">{t("attention.none")}</p>
  ) : (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <Attention key={item.kind === "expiring" ? item.id : item.kind} item={item} now={now} />
      ))}
    </ul>
  );
}

async function LiveList({ now }: { now: Date }) {
  const [t, format, latest] = await Promise.all([getTranslations("Admin.dashboard"), getFormatter(), liveAnnouncements()]);
  return latest.length === 0 ? (
    <p className={ui.muted}>{t("live.none")}</p>
  ) : (
    <ul className="divide-y divide-line">
      {latest.map((a) => {
        const photo = uploadedPhoto(a);
        return (
          <li key={a.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
            {photo ? (
              // The whole picture, never cropped. Decorative here: the title beside it says what it is.
              <picture className="shrink-0">
                <source type="image/avif" srcSet={photo.avifSrcSet} sizes="64px" />
                <img
                  src={photo.src}
                  srcSet={photo.srcSet}
                  sizes="64px"
                  alt=""
                  loading="lazy"
                  className="size-16 rounded-lg bg-azure-100 object-contain"
                />
              </picture>
            ) : (
              <span className="flex w-16 shrink-0 justify-center">
                <AnnouncementIcon category={a.category} />
              </span>
            )}
            <div className="min-w-0">
              <p className="font-bold wrap-anywhere">
                <NavLink href={`/admin/announcements/${a.id}`}>{a.title}</NavLink>
              </p>
              <p className="text-sm text-muted">
                {a.expiresAt
                  ? t("live.until", { date: format.dateTime(endPhrase(a.expiresAt, now).day, { dateStyle: "medium" }) })
                  : t("live.noEnd")}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

async function ComingList() {
  const [t, coming] = await Promise.all([getTranslations("Admin.dashboard"), comingDates()]);
  return coming.length === 0 ? (
    <p className={ui.muted}>{t("coming.none")}</p>
  ) : (
    <ul className="space-y-4">
      {coming.map(({ event, occurrence }) => (
        <li key={`${event.id}-${occurrence.originalStart.toISOString()}`} className="flex gap-3">
          <DateBlock date={occurrence.start} />
          <div className="min-w-0">
            <p className="font-bold wrap-anywhere">
              <NavLink href={`/admin/events/${event.id}`}>{event.title}</NavLink>
            </p>
            <p className="text-sm text-muted">
              <When start={occurrence.start} end={occurrence.end} />
            </p>
            {occurrence.cancelled && <p className="text-sm font-semibold text-danger">{t("coming.cancelled")}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

async function ActivityList({ now }: { now: Date }) {
  const [t, format, activity] = await Promise.all([getTranslations("Admin.dashboard"), getFormatter(), recentActivity()]);
  return activity.length === 0 ? (
    <p className={ui.muted}>{t("activity.none")}</p>
  ) : (
    <ol className="space-y-3">
      {activity.map((e) => {
        // Audit actions are "entity.verb", the same shape as the message keys.
        const key = `activity.actions.${e.action}` as "activity.actions.site.update";
        return (
          <li key={e.id} className="border-l-2 border-azure-300 pl-3">
            <p className="wrap-anywhere">
              {t.rich("activity.line", {
                who: (chunks) => <span className="font-semibold">{chunks}</span>,
                name: e.name ?? t("activity.system"),
                what: t.has(key) ? t(key) : t("activity.unknown", { action: e.action }),
              })}
            </p>
            <p className="text-sm text-muted">
              <time dateTime={e.at.toISOString()}>{format.relativeTime(e.at, now)}</time>
            </p>
          </li>
        );
      })}
    </ol>
  );
}

/** A titled card. Its title shows at once; its contents have their own placeholder, so no part waits for another. */
function Panel({ id, title, more, children }: { id: string; title: string; more?: { href: string; label: string }; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={ui.card}>
      <h2 id={id} className={`${ui.h2} mb-3`}>
        {title}
      </h2>
      <Suspense fallback={<SkeletonRows />}>{children}</Suspense>
      {more && (
        <p className="mt-4 border-t border-line pt-1">
          <NavLink href={more.href} className="inline-flex min-h-11 items-center font-semibold">
            {more.label}
          </NavLink>
        </p>
      )}
    </section>
  );
}

/** A count that opens its page; the whole card is the tap target. */
function Stat({ href, count, label }: { href: string; count: () => Promise<number>; label: string }) {
  return (
    <li className="min-w-0">
      <NavLink
        href={href}
        className="flex h-full flex-col gap-3 rounded-xl border border-line bg-white p-4 text-ink no-underline shadow-sm hover:border-azure-300 sm:flex-row sm:items-center sm:gap-4"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-azure-100 text-azure-700">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-7 fill-none stroke-current stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round]"
          >
            {ADMIN_ICONS[href]}
          </svg>
        </span>
        <span className="min-w-0">
          <span className="block font-heading text-4xl font-bold leading-none text-azure-900">
            <Suspense
              fallback={
                <>
                  <LoadingText />
                  <Skeleton className="h-9 w-10" />
                </>
              }
            >
              <Count count={count} />
            </Suspense>
          </span>{" "}
          <span className="mt-1 block text-sm text-muted">{label}</span>
        </span>
      </NavLink>
    </li>
  );
}

async function Count({ count }: { count: () => Promise<number> }) {
  return await count();
}

async function Attention({ item, now }: { item: AttentionItem; now: Date }) {
  const [t, format] = await Promise.all([getTranslations("Admin.dashboard.attention"), getFormatter()]);

  const describe = (): { text: string; href: string; action: string; label?: string } => {
    switch (item.kind) {
      case "expiring": {
        const { when, day } = endPhrase(item.expiresAt, now);
        return {
          text: t("expiring", {
            title: item.title,
            when,
            day: format.dateTime(day, { weekday: "long", day: "numeric", month: "short" }),
            time: format.dateTime(item.expiresAt, { hour: "numeric", minute: "2-digit" }),
          }),
          href: `/admin/announcements/${item.id}`,
          action: t("extend"),
          label: t("extendLabel", { title: item.title }),
        };
      }
      case "quiet":
        return { text: t("quiet", { days: QUIET_DAYS }), href: "/admin/announcements/new", action: t("quietAction") };
      case "noDates":
      case "noService":
        return { text: t(item.kind), href: "/admin/events/new", action: t("addEvent") };
      case "drafts":
        return { text: t("drafts", { count: item.count }), href: "/admin/announcements", action: t("review") };
      case "noRector":
        return { text: t("noRector"), href: "/admin/leadership/new", action: t("addLeader") };
      case "committeePhotos":
        return { text: t("committeePhotos", { count: item.count }), href: "/admin/committees", action: t("addPhotos") };
    }
  };

  const { text, href, action, label } = describe();
  const urgent = item.kind === "expiring";
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0">
      <p className={`flex min-w-0 flex-1 basis-60 items-start gap-3 ${urgent ? "font-semibold text-warning" : ""}`}>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={`mt-0.5 size-5 shrink-0 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round] ${urgent ? "" : "text-azure-700"}`}
        >
          <circle cx="12" cy="12" r="9" />
          <path d={urgent ? "M12 7v5l3 2" : "M12 11v5M12 8h.01"} />
        </svg>
        <span className="min-w-0 wrap-anywhere">{text}</span>
      </p>
      <NavLink href={href} aria-label={label} className={ui.secondary}>
        {action}
      </NavLink>
    </li>
  );
}
