// What the admin dashboard shows. Each part is only read when the role may act on it.

import "server-only";
import { prisma } from "@/server/db";
import { can, type Actor } from "@/server/policy";
import { getLiveAnnouncements, getNextService, getUpcomingEvents } from "@/server/public";

const DAY_MS = 86_400_000;
export const QUIET_DAYS = 7;
const EXPIRY_NOTICE_DAYS = 3;
const COMING_DAYS = 30;
const LIST_LENGTH = 4;
const ACTIVITY_LENGTH = 6;

/** Things on the website that someone should act on, most urgent first. */
export type AttentionItem =
  | { kind: "expiring"; id: string; title: string; expiresAt: Date }
  | { kind: "quiet" }
  | { kind: "noDates" }
  | { kind: "noService" }
  | { kind: "drafts"; count: number }
  | { kind: "noRector" }
  | { kind: "committeePhotos"; count: number };

export async function contentOverview(actor: Actor, now: Date) {
  const live = { status: "PUBLISHED" as const, publishAt: { lte: now }, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] };
  const [liveCount, drafts, expiring, lastPost, coming, nextService, committees, withoutPhoto, videos, latest, ministers] = await Promise.all([
    prisma.announcement.count({ where: live }),
    prisma.announcement.count({ where: { status: "DRAFT" } }),
    prisma.announcement.findMany({
      where: { ...live, OR: undefined, expiresAt: { gt: now, lte: new Date(now.getTime() + EXPIRY_NOTICE_DAYS * DAY_MS) } },
      select: { id: true, title: true, expiresAt: true },
      orderBy: { expiresAt: "asc" },
    }),
    prisma.announcement.findFirst({
      where: { status: "PUBLISHED", publishAt: { lte: now } },
      orderBy: { publishAt: "desc" },
      select: { publishAt: true },
    }),
    getUpcomingEvents(COMING_DAYS),
    getNextService(),
    prisma.committee.count({ where: { isPublic: true } }),
    prisma.committee.count({ where: { isPublic: true, photoVersion: null } }),
    prisma.video.count({ where: { status: "PUBLISHED" } }),
    getLiveAnnouncements(LIST_LENGTH),
    prisma.leader.findMany({ where: { team: "MINISTERS", isPublic: true }, select: { role: true } }),
  ]);
  const dates = coming.filter((d) => !d.occurrence.cancelled);

  const attention: AttentionItem[] = expiring.map((a) => ({ kind: "expiring", id: a.id, title: a.title, expiresAt: a.expiresAt! }));
  if (!lastPost?.publishAt || now.getTime() - lastPost.publishAt.getTime() > QUIET_DAYS * DAY_MS) attention.push({ kind: "quiet" });
  if (!nextService) attention.push({ kind: dates.length ? "noService" : "noDates" });
  if (drafts) attention.push({ kind: "drafts", count: drafts });
  if (can(actor, "site.edit") && !ministers.some((m) => /^\s*rector\b/i.test(m.role))) attention.push({ kind: "noRector" });
  if (withoutPhoto) attention.push({ kind: "committeePhotos", count: withoutPhoto });

  const expiries = await prisma.announcement.findMany({ where: { id: { in: latest.map((a) => a.id) } }, select: { id: true, expiresAt: true } });
  const expiresAt = new Map(expiries.map((a) => [a.id, a.expiresAt]));

  return {
    attention,
    counts: { announcements: liveCount, dates: dates.length, committees, videos },
    nextService,
    latest: latest.map((a) => ({ ...a, expiresAt: expiresAt.get(a.id) ?? null })),
    coming: coming.slice(0, LIST_LENGTH),
  };
}

/** The latest changes with who made them. Sign-ins are left to the full audit log. */
export async function recentActivity() {
  const entries = await prisma.auditLog.findMany({
    where: { NOT: { action: { startsWith: "auth." } } },
    orderBy: { at: "desc" },
    take: ACTIVITY_LENGTH,
    select: { id: true, action: true, actorId: true, at: true },
  });
  const actorIds = [...new Set(entries.flatMap((e) => e.actorId ?? []))];
  const actors = await prisma.user.findMany({ where: { id: { in: actorIds } }, select: { id: true, name: true } });
  const names = new Map(actors.map((a) => [a.id, a.name]));
  return entries.map((e) => ({ id: e.id, action: e.action, at: e.at, name: e.actorId ? (names.get(e.actorId) ?? null) : null }));
}
