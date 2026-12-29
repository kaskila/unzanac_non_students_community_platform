import { z } from "zod";
import type { SlidePlace } from "@/generated/prisma/enums";
import { audit } from "@/server/audit";
import { prisma } from "@/server/db";
import { ServiceError } from "@/server/errors";
import { fields } from "@/server/forms";
import { can, type Actor } from "@/server/policy";
import { assertPhotoSize, finishBannerUpload, removeBanner, startBannerUpload } from "@/server/services/banner";

// Photos of the sliders on the home and About pages. Checking and resizing: src/server/services/banner.ts.

function assertCanEdit(actor: Actor) {
  if (!can(actor, "site.edit")) throw new ServiceError("forbidden");
}

export async function listSlidesForAdmin(place: SlidePlace) {
  return prisma.heroSlide.findMany({ where: { place }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
}

const altSchema = fields.required(200);

/** Step 1: create the slide (hidden until processed) and a presigned upload URL. */
export async function startSlideUpload(actor: Actor, place: SlidePlace, input: { alt: string; fileName: string; size: number }) {
  assertCanEdit(actor);
  const alt = altSchema.safeParse(input.alt);
  if (!alt.success) throw new z.ZodError([{ code: "custom", path: ["alt"], message: "required", input: input.alt }]);
  assertPhotoSize(input.size); // before the slide is created

  const last = await prisma.heroSlide.findFirst({ where: { place }, orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
  const slide = await prisma.heroSlide.create({
    data: { place, alt: alt.data, active: false, sortOrder: (last?.sortOrder ?? -1) + 1, createdById: actor.id },
  });
  return startBannerUpload(actor, "HERO", slide.id, input);
}

/** Step 2: check the photo, store the resized copies, show the slide. */
export async function finishSlideUpload(actor: Actor, uploadId: string) {
  assertCanEdit(actor);
  const { targetId, version } = await finishBannerUpload("HERO", uploadId, (id) =>
    prisma.heroSlide.delete({ where: { id } }).catch(() => undefined),
  );
  await prisma.heroSlide.update({ where: { id: targetId }, data: { version, active: true } });
  await audit({ actorId: actor.id, action: "hero.upload", entityType: "heroSlide", entityId: targetId });
}

const slideSchema = z.object({
  alt: fields.required(200),
  sortOrder: z.coerce.number().int("invalid").min(0, "invalid").max(999, "invalid"),
  active: fields.checkbox,
});

export async function updateSlide(actor: Actor, id: string, input: Record<string, string>) {
  assertCanEdit(actor);
  const data = slideSchema.parse(input);
  await prisma.heroSlide.update({ where: { id }, data });
  await audit({ actorId: actor.id, action: "hero.update", entityType: "heroSlide", entityId: id });
}

export async function deleteSlide(actor: Actor, id: string) {
  assertCanEdit(actor);
  const slide = await prisma.heroSlide.findUnique({ where: { id } });
  if (!slide) return;
  if (slide.version) await removeBanner(slide.id, slide.version);
  await prisma.heroSlide.delete({ where: { id } });
  await audit({ actorId: actor.id, action: "hero.delete", entityType: "heroSlide", entityId: id });
}
