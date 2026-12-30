import { getFormatter, getTranslations } from "next-intl/server";
import { NavLink } from "@/components/public/nav-link";
import { pub } from "@/components/public/ui";
import { toWallClock } from "@/lib/dates";
import { parseRRule } from "@/lib/recurrence";

type ScheduleEvent = { slug: string; title: string; venue: string; startsAt: Date; endsAt: Date; rrule: string | null };

/** How often an event repeats: "Every Sunday", "Last Friday of every month"; empty for a one-off. */
export async function repeatText(event: Pick<ScheduleEvent, "startsAt" | "rrule">): Promise<string> {
  const [t, format] = await Promise.all([getTranslations("Content.schedule"), getFormatter()]);
  const rule = parseRRule(event.rrule);
  if (!rule) return "";
  const weekday = format.dateTime(event.startsAt, { weekday: "long" });
  if (rule.freq === "WEEKLY") return rule.interval === 2 ? t("fortnightly", { weekday }) : t("weekly", { weekday });
  if ("monthDay" in rule) return t("monthlyDate", { day: toWallClock(event.startsAt).getUTCDate() });
  return rule.nth === -1 ? t("monthlyLast", { weekday }) : t("monthlyNth", { nth: rule.nth, weekday });
}

/**
 * The regular schedule: "Every Sunday · 9:00 – 10:30 am · Divine service". `columns` is for
 * full-width pages: separate cards side by side on wider screens, still one compact list on phones.
 */
export async function ScheduleList({ events, columns = false }: { events: readonly ScheduleEvent[]; columns?: boolean }) {
  const format = await getFormatter();
  const patterns = await Promise.all(events.map(repeatText));

  return (
    <ul className={`divide-y divide-line rounded-lg border border-line bg-white ${columns ? "sm:grid sm:grid-cols-2 sm:gap-4 sm:divide-y-0 sm:rounded-none sm:border-0 lg:grid-cols-3" : ""}`}>
      {events.map((event, i) => (
        <li key={event.slug} className={`px-4 py-3 ${columns ? "relative active:bg-azure-50 sm:rounded-lg sm:border sm:border-line sm:shadow-sm sm:hover:border-azure-300" : ""}`}>
          <p className="font-semibold text-azure-900">{patterns[i]}</p>
          <p>
            {format.dateTimeRange(event.startsAt, event.endsAt, { hour: "numeric", minute: "2-digit" })} ·{" "}
            <NavLink href={`/events/${event.slug}`} className={columns ? `${pub.cardLink} no-underline` : undefined}>
              {event.title}
            </NavLink>
          </p>
          <p className={`text-sm ${pub.muted}`}>{event.venue}</p>
        </li>
      ))}
    </ul>
  );
}
