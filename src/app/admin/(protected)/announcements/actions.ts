"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { PhotoUploadStart } from "@/components/admin/photo-upload";
import { TAGS } from "@/server/cache-tags";
import { formValues, toFormState, type FormState } from "@/server/forms";
import {
  deleteAnnouncementPhoto,
  finishAnnouncementPhotoUpload,
  saveAnnouncement,
  startAnnouncementPhotoUpload,
} from "@/server/services/announcements";
import { requirePermission } from "@/server/session";

/**
 * Create (id = null) or update an announcement. The submit button's `intent` decides the status;
 * "photo" (new announcements only) saves a draft and opens it at the photo section.
 */
export async function saveAnnouncementAction(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.manage");
  const values = formValues(formData);
  const addPhoto = !id && values.intent === "photo";
  if (addPhoto) values.intent = "save";
  let savedId: string;
  try {
    savedId = (await saveAnnouncement(actor, id, values)).id;
  } catch (error) {
    return toFormState(error);
  }
  updateTag(TAGS.announcements);
  if (addPhoto) redirect(`/admin/announcements/${savedId}#photo`);
  if (!id) redirect("/admin/announcements");
  refresh();
  return { ok: true };
}

export async function startAnnouncementPhotoAction(id: string, alt: string, fileName: string, size: number): Promise<PhotoUploadStart> {
  const actor = await requirePermission("content.manage");
  try {
    return await startAnnouncementPhotoUpload(actor, id, { alt, fileName, size });
  } catch (error) {
    return { error: toFormState(error).error ?? "generic" };
  }
}

export async function finishAnnouncementPhotoAction(uploadId: string, alt: string): Promise<{ ok?: boolean; error?: string }> {
  const actor = await requirePermission("content.manage");
  try {
    await finishAnnouncementPhotoUpload(actor, uploadId, alt);
  } catch (error) {
    return { error: toFormState(error).error ?? "generic" };
  }
  updateTag(TAGS.announcements);
  refresh();
  return { ok: true };
}

export async function deleteAnnouncementPhotoAction(id: string): Promise<void> {
  const actor = await requirePermission("content.manage");
  await deleteAnnouncementPhoto(actor, id);
  updateTag(TAGS.announcements);
  refresh();
}
