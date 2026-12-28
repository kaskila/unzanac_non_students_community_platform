"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { PhotoUploadStart } from "@/components/admin/photo-upload";
import { TAGS } from "@/server/cache-tags";
import { ServiceError } from "@/server/errors";
import { formValues, toFormState, type FormState } from "@/server/forms";
import {
  createCommittee,
  deleteCommitteePhoto,
  finishCommitteePhotoUpload,
  startCommitteePhotoUpload,
  updateCommittee,
} from "@/server/services/committees";
import { requirePermission } from "@/server/session";

export async function saveCommitteeAction(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.manage");
  try {
    if (id) await updateCommittee(actor, id, formValues(formData));
    else await createCommittee(actor, formValues(formData));
  } catch (error) {
    return toFormState(error);
  }
  // Committee names also appear on announcements and events.
  updateTag(TAGS.committees);
  updateTag(TAGS.announcements);
  updateTag(TAGS.events);
  if (!id) redirect("/admin/committees");
  refresh();
  return { ok: true };
}

const errorCode = (error: unknown) => {
  if (error instanceof ServiceError) return error.code;
  console.error(error);
  return "generic";
};

export async function startCommitteePhotoAction(id: string, alt: string, fileName: string, size: number): Promise<PhotoUploadStart> {
  const actor = await requirePermission("content.manage");
  try {
    return await startCommitteePhotoUpload(actor, id, { alt, fileName, size });
  } catch (error) {
    return { error: errorCode(error) };
  }
}

export async function finishCommitteePhotoAction(uploadId: string, alt: string): Promise<{ ok?: boolean; error?: string }> {
  const actor = await requirePermission("content.manage");
  try {
    await finishCommitteePhotoUpload(actor, uploadId, alt);
  } catch (error) {
    return { error: errorCode(error) };
  }
  updateTag(TAGS.committees);
  refresh();
  return { ok: true };
}

export async function deleteCommitteePhotoAction(id: string): Promise<void> {
  const actor = await requirePermission("content.manage");
  await deleteCommitteePhoto(actor, id);
  updateTag(TAGS.committees);
  refresh();
}
