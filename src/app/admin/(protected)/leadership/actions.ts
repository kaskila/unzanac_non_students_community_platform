"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { PhotoUploadStart } from "@/components/admin/photo-upload";
import { TAGS } from "@/server/cache-tags";
import { formValues, toFormState, type FormState } from "@/server/forms";
import {
  createLeader,
  deleteLeader,
  deleteLeaderPhoto,
  finishLeaderPhotoUpload,
  startLeaderPhotoUpload,
  updateLeader,
} from "@/server/services/leaders";
import { requirePermission } from "@/server/session";

/** A new person opens their edit page, where the photo is added. */
export async function saveLeaderAction(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("site.edit");
  let createdId: string | null = null;
  try {
    if (id) await updateLeader(actor, id, formValues(formData));
    else createdId = (await createLeader(actor, formValues(formData))).id;
  } catch (error) {
    return toFormState(error);
  }
  updateTag(TAGS.leaders);
  if (createdId) redirect(`/admin/leadership/${createdId}#photo`);
  refresh();
  return { ok: true };
}

export async function deleteLeaderAction(id: string): Promise<void> {
  const actor = await requirePermission("site.edit");
  await deleteLeader(actor, id);
  updateTag(TAGS.leaders);
  redirect("/admin/leadership");
}

export async function startLeaderPhotoAction(id: string, _alt: string, fileName: string, size: number): Promise<PhotoUploadStart> {
  const actor = await requirePermission("site.edit");
  try {
    return await startLeaderPhotoUpload(actor, id, { fileName, size });
  } catch (error) {
    return { error: toFormState(error).error ?? "generic" };
  }
}

export async function finishLeaderPhotoAction(uploadId: string): Promise<{ ok?: boolean; error?: string }> {
  const actor = await requirePermission("site.edit");
  try {
    await finishLeaderPhotoUpload(actor, uploadId);
  } catch (error) {
    return { error: toFormState(error).error ?? "generic" };
  }
  updateTag(TAGS.leaders);
  refresh();
  return { ok: true };
}

export async function deleteLeaderPhotoAction(id: string): Promise<void> {
  const actor = await requirePermission("site.edit");
  await deleteLeaderPhoto(actor, id);
  updateTag(TAGS.leaders);
  refresh();
}
