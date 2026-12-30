import { describe, expect, it } from "vitest";
import { arrangeActivities, groupByMonth } from "@/lib/activities";

const date = (slug: string, iso: string, change: { cancelled?: boolean; moved?: boolean; note?: string } = {}) => {
  const start = new Date(iso);
  return {
    event: { slug },
    occurrence: { originalStart: start, start, end: new Date(start.getTime() + 3_600_000), cancelled: false, moved: false, note: null, ...change },
  };
};

describe("Activities page", () => {
  it("shows a repeating activity once, so it does not bury the others", () => {
    const [s1, s2, concert, s3] = [
      date("service", "2027-01-03T07:00:00Z"),
      date("service", "2027-01-10T07:00:00Z"),
      date("concert", "2027-01-16T12:00:00Z"),
      date("service", "2027-01-17T07:00:00Z"),
    ];
    expect(arrangeActivities([s1, s2, concert, s3])).toEqual({ next: s1, comingUp: [concert] });
  });

  it("always keeps cancelled, moved and annotated dates", () => {
    const choir = date("choir", "2027-01-02T14:00:00Z");
    const cancelled = date("service", "2027-01-03T07:00:00Z", { cancelled: true });
    const following = date("service", "2027-01-10T07:00:00Z");
    const moved = date("service", "2027-01-17T09:00:00Z", { moved: true });
    const noted = date("service", "2027-01-24T07:00:00Z", { note: "Bring a hymn book" });
    expect(arrangeActivities([choir, cancelled, following, moved, noted])).toEqual({ next: choir, comingUp: [cancelled, following, moved, noted] });
  });

  it("never offers a cancelled date as the next activity", () => {
    const cancelled = date("service", "2027-01-03T07:00:00Z", { cancelled: true });
    expect(arrangeActivities([cancelled])).toEqual({ next: null, comingUp: [cancelled] });
    expect(arrangeActivities([])).toEqual({ next: null, comingUp: [] });
  });

  it("groups by month in Lusaka time", () => {
    const lateJanuary = date("a", "2027-01-31T21:59:00Z"); // 23:59 in Lusaka
    const february = date("b", "2027-01-31T22:00:00Z"); // midnight in Lusaka
    expect(groupByMonth([lateJanuary, february])).toEqual([
      { key: "2027-01", items: [lateJanuary] },
      { key: "2027-02", items: [february] },
    ]);
  });
});
