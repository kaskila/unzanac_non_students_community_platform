// How the Activities page (/events) arranges its dates.

import { localDateKey } from "@/lib/dates";
import type { Occurrence } from "@/lib/recurrence";

type Dated = { event: { slug: string }; occurrence: Occurrence };

/**
 * Split dates (in time order) into the next activity and the list below it. A repeating activity
 * would fill the list with the same line, so only its next date is kept, plus every date that needs
 * attention: cancelled, moved or with a note.
 */
export function arrangeActivities<T extends Dated>(dates: readonly T[]): { next: T | null; comingUp: T[] } {
  const seen = new Set<string>();
  let next: T | null = null;
  const comingUp: T[] = [];
  for (const item of dates) {
    const { cancelled, moved, note } = item.occurrence;
    const isNextDate = !cancelled && !seen.has(item.event.slug);
    if (isNextDate) seen.add(item.event.slug);
    if (isNextDate && !next) next = item;
    else if (isNextDate || cancelled || moved || note) comingUp.push(item);
  }
  return { next, comingUp };
}

/** Group dates (in time order) by calendar month in Lusaka; `key` is "YYYY-MM". */
export function groupByMonth<T extends Dated>(dates: readonly T[]): { key: string; items: T[] }[] {
  const months = new Map<string, T[]>();
  for (const item of dates) {
    const key = localDateKey(item.occurrence.start).slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), item]);
  }
  return [...months].map(([key, items]) => ({ key, items }));
}
