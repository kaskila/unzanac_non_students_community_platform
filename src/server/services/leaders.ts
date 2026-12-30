import { z } from "zod";
import { LEADER_TEAMS, PORTRAIT_ASPECT, PORTRAIT_WIDTHS } from "@/lib/leaders";
import { audit } from "@/server/audit";
import { prisma } from "@/server/db";
import { ServiceError } from "@/server/errors";
import { fields } from "@/server/forms";
import { can, type Actor } from "@/server/policy";
import { finishBannerUpload, removeBanner, startBannerUpload } from "@/server/services/banner";

// Ministers and youth leaders shown on the About page. Only names, roles and photos: no contact details.

const PORTRAIT = { widths: PORTRAIT_WIDTHS, aspect: PORTRAIT_ASPECT };

function assertCanEdit(actor: Actor) {
  if (!can(actor, "site.edit")) throw new ServiceError("forbidden");
}

export const leaderSchema = z.object({
  team: z.enum(LEADER_TEAMS),
  name: fields.required(80),
  role: fields.required(60),
  message: fields.optional(400),
  sortOrder: z.coerce.number().int("invalid").min(0, "invalid").max(999, "invalid"),
  isPublic: fields.checkbox,
});

export async function listLeadersForAdmin() {
  return prisma.leader.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
}

export async function getLeaderForAdmin(id: string) {
  return prisma.leader.findUnique({ where: { id } });
}

export async function createLeader(actor: Actor, input: Record<string, string>) {
  assertCanEdit(actor);
  const leader = await prisma.leader.create({ data: leaderSchema.parse(input) });
  await audit({ actorId: actor.id, action: "leader.create", entityType: "leader", entityId: leader.id });
  return leader;
}

export async function updateLeader(actor: Actor, id: string, input: Record<string, string>) {
  assertCanEdit(actor);
  await prisma.leader.update({ where: { id }, data: leaderSchema.parse(input) });
  await audit({ actorId: actor.id, action: "leader.update", entityType: "leader", entityId: id });
}

/** Removes the person and their photo from the site and storage. */
export async function deleteLeader(actor: Actor, id: string) {
  assertCanEdit(actor);
  const leader = await prisma.leader.findUnique({ where: { id }, select: { photoVersion: true } });
  if (!leader) return;
  if (leader.photoVersion) await removeBanner(id, leader.photoVersion, PORTRAIT_WIDTHS);
  await prisma.leader.delete({ where: { id } });
  await audit({ actorId: actor.id, action: "leader.delete", entityType: "leader", entityId: id });
}

export async function startLeaderPhotoUpload(actor: Actor, id: string, input: { fileName: string; size: number }) {
  assertCanEdit(actor);
  if (!(await prisma.leader.findUnique({ where: { id }, select: { id: true } }))) throw new ServiceError("not_found");
  return startBannerUpload(actor, "LEADER", id, input);
}

/** The old photo stays until the new one is ready, then its files are deleted. */
export async function finishLeaderPhotoUpload(actor: Actor, uploadId: string) {
  assertCanEdit(actor);
  const { targetId: id, version } = await finishBannerUpload("LEADER", uploadId, undefined, PORTRAIT);
  const before = await prisma.leader.findUnique({ where: { id }, select: { photoVersion: true } });
  await prisma.leader.update({ where: { id }, data: { photoVersion: version } });
  if (before?.photoVersion) await removeBanner(id, before.photoVersion, PORTRAIT_WIDTHS);
  await audit({ actorId: actor.id, action: "leader.photo", entityType: "leader", entityId: id });
}

export async function deleteLeaderPhoto(actor: Actor, id: string) {
  assertCanEdit(actor);
  const leader = await prisma.leader.findUnique({ where: { id }, select: { photoVersion: true } });
  if (!leader?.photoVersion) return;
  await prisma.leader.update({ where: { id }, data: { photoVersion: null } });
  await removeBanner(id, leader.photoVersion, PORTRAIT_WIDTHS);
  await audit({ actorId: actor.id, action: "leader.photo_delete", entityType: "leader", entityId: id });
}
