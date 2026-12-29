import { getFormatter } from "next-intl/server";

/**
 * A small calendar page: weekday, day and month in Lusaka time. Decorative: always put the full
 * date and time in text beside it (<When>), so screen readers skip this one.
 */
export async function DateBlock({ date, large = false }: { date: Date; large?: boolean }) {
  const format = await getFormatter();
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 flex-col items-center justify-center self-start rounded-lg leading-tight ${large ? "min-w-20 bg-azure-700 p-2 text-white" : "min-w-14 bg-azure-100 p-1.5 text-azure-900"}`}
    >
      <span className="text-sm font-semibold">{format.dateTime(date, { weekday: "short" })}</span>
      <span className={`font-bold ${large ? "text-3xl" : "text-xl"}`}>{format.dateTime(date, { day: "numeric" })}</span>
      <span className="text-sm">{format.dateTime(date, { month: "short" })}</span>
    </span>
  );
}
