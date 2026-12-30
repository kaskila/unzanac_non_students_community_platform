import { randomBytes } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";
import sharp from "sharp";
import type { UploadKind } from "@/generated/prisma/client";
import { checkFile } from "@/lib/file-rules";
import { HERO_ASPECT, HERO_AVIF_QUALITY, HERO_QUALITY, HERO_WIDTHS, heroImageKey } from "@/lib/hero";
import { prisma } from "@/server/db";
import { ServiceError } from "@/server/errors";
import { fields } from "@/server/forms";
import type { Actor } from "@/server/policy";
import { storage, UPLOAD_URL_SECONDS } from "@/server/storage";

// Banner photos for the sliders, committees and announcements, and leaders' portraits. An admin uploads one photo; the server
// checks it is really a JPG, PNG or WebP, then stores small copies cropped to the banner (or portrait) shape, so a
// phone downloads ~20 KB (AVIF, or WebP on older phones) instead of a multi-megabyte camera file.
// Re-encoding also drops EXIF data (such as GPS location). The original upload is deleted.
// Callers check permissions and write the audit log.

const PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 10 * 1024 * 1024;

type Shape = { widths: readonly number[]; /** height / width; "full" keeps the whole picture */ aspect: number | "full" };
const BANNER: Shape = { widths: HERO_WIDTHS, aspect: HERO_ASPECT };
/** Announcements: often posters, so nothing is cut off and small text gets a little more quality. */
export const WHOLE_PICTURE: Shape = { widths: HERO_WIDTHS, aspect: "full" };

export function assertPhotoSize(size: number) {
  if (!Number.isInteger(size) || size <= 0 || size > MAX_BYTES) throw new ServiceError("file_size");
}

const photoAltSchema = fields.required(200);

/** Every photo needs a description for screen readers. */
export function parsePhotoAlt(input: string): string {
  const alt = photoAltSchema.safeParse(input);
  if (!alt.success) throw new ServiceError("alt_required");
  return alt.data;
}

/** Step 1: a presigned URL the browser uploads the photo to. */
export async function startBannerUpload(
  actor: Actor,
  kind: UploadKind,
  targetId: string,
  input: { fileName: string; size: number },
) {
  assertPhotoSize(input.size);
  const storageKey = `hero/${targetId}/${randomBytes(9).toString("base64url")}.file`;
  const pending = await prisma.pendingUpload.create({
    data: {
      kind,
      storageKey,
      targetId,
      fileName: input.fileName.slice(0, 255),
      sizeBytes: input.size,
      createdById: actor.id,
      expiresAt: new Date(Date.now() + (UPLOAD_URL_SECONDS + 300) * 1000),
    },
  });
  const { url, headers } = await storage().presignUpload(storageKey);
  return { uploadId: pending.id, url, headers };
}

/**
 * Step 2: check the uploaded photo and store its resized copies. Returns the new version, which the
 * caller saves on the target. A bad file is cleaned up, then `onFail` runs.
 */
export async function finishBannerUpload(
  kind: UploadKind,
  uploadId: string,
  onFail?: (targetId: string) => Promise<unknown>,
  shape: Shape = BANNER,
) {
  const pending = await prisma.pendingUpload.findUnique({ where: { id: uploadId } });
  if (!pending || pending.kind !== kind || pending.expiresAt < new Date()) throw new ServiceError("upload_expired");
  const store = storage();
  const { targetId } = pending;

  const fail = async (code: string): Promise<never> => {
    await store.remove(pending.storageKey);
    await prisma.pendingUpload.delete({ where: { id: pending.id } });
    await onFail?.(targetId);
    throw new ServiceError(code);
  };

  const size = await store.size(pending.storageKey);
  if (size === null) return fail("upload_missing");
  const original = await store.read(pending.storageKey);
  const detected = await fileTypeFromBuffer(original);
  const check = checkFile(detected?.mime, size);
  if (!check.ok || !PHOTO_TYPES.has(check.mimeType)) return fail(check.ok ? "photo_type" : `file_${check.reason}`);

  const version = randomBytes(6).toString("base64url").replace(/[^A-Za-z0-9]/g, "x");
  const full = shape.aspect === "full";
  let aspect = full ? 1 : (shape.aspect as number);
  try {
    if (full) {
      const { width: w, height: h, orientation = 1 } = await sharp(original).metadata();
      aspect = orientation >= 5 ? w / h : h / w; // 5–8: the phone stored the picture on its side
    }
    for (const width of shape.widths) {
      const banner = () =>
        sharp(original)
          .rotate() // respect the phone's orientation flag before it is dropped
          .resize({ width, height: Math.round(width * aspect), fit: "cover", position: "attention" });
      const webp = await banner().webp({ quality: full ? 65 : HERO_QUALITY }).toBuffer();
      const avif = await banner().avif({ quality: full ? 50 : HERO_AVIF_QUALITY, effort: 4 }).toBuffer();
      await store.put(heroImageKey(targetId, version, width, "webp"), new Uint8Array(webp), "image/webp");
      await store.put(heroImageKey(targetId, version, width, "avif"), new Uint8Array(avif), "image/avif");
    }
  } catch {
    return fail("photo_unreadable");
  }

  await store.remove(pending.storageKey);
  await prisma.pendingUpload.delete({ where: { id: pending.id } });
  return { targetId, version, aspect };
}

/** Delete every resized copy of one version. */
export async function removeBanner(targetId: string, version: string, widths: readonly number[] = HERO_WIDTHS) {
  for (const width of widths) {
    for (const format of ["webp", "avif"] as const) {
      await storage().remove(heroImageKey(targetId, version, width, format));
    }
  }
}
