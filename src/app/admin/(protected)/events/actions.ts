"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { PhotoUploadStart } from "@/components/admin/photo-upload";
import { TAGS } from "@/server/cache-tags";
import { formValues, toFormState, type FormState } from "@/server/forms";
import {
  clearOccurrenceException,
  deleteEventPhoto,
  finishEventPhotoUpload,
  saveEvent,
  setOccurrenceException,
  startEventPhotoUpload,
} from "@/server/services/events";
import { requirePermission } from "@/server/session";

/**
 * Create (id = null) or update an event. The submit button's `intent` decides the status; "photo" (new
 * events only) saves a draft and opens it at the picture section.
 */
export async function saveEventAction(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.manage");
  const values = formValues(formData);
  const addPhoto = !id && values.intent === "photo";
  if (addPhoto) values.intent = "save";
  let createdId: string | null = null;
  try {
    const event = await saveEvent(actor, id, values);
    if (!id) createdId = event.id;
  } catch (error) {
    return toFormState(error);
  }
  updateTag(TAGS.events);
  // New events open on their edit page, where single dates can be cancelled or moved.
  if (createdId) redirect(`/admin/events/${createdId}${addPhoto ? "#photo" : ""}`);
  refresh();
  return { ok: true };
}

export async function startEventPhotoAction(id: string, alt: string, fileName: string, size: number): Promise<PhotoUploadStart> {
  const actor = await requirePermission("content.manage");
  try {
    return await startEventPhotoUpload(actor, id, { alt, fileName, size });
  } catch (error) {
    return { error: toFormState(error).error ?? "generic" };
  }
}

export async function finishEventPhotoAction(uploadId: string, alt: string): Promise<{ ok?: boolean; error?: string }> {
  const actor = await requirePermission("content.manage");
  try {
    await finishEventPhotoUpload(actor, uploadId, alt);
  } catch (error) {
    return { error: toFormState(error).error ?? "generic" };
  }
  updateTag(TAGS.events);
  refresh();
  return { ok: true };
}

export async function deleteEventPhotoAction(id: string): Promise<void> {
  const actor = await requirePermission("content.manage");
  await deleteEventPhoto(actor, id);
  updateTag(TAGS.events);
  refresh();
}

/** Cancel or move one date of a recurring event. */
export async function setDateAction(eventId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.manage");
  try {
    await setOccurrenceException(actor, eventId, formValues(formData));
  } catch (error) {
    return toFormState(error);
  }
  updateTag(TAGS.events);
  refresh();
  return { ok: true };
}

/** Undo a cancellation or move. */
export async function restoreDateAction(eventId: string, exceptionId: string): Promise<void> {
  const actor = await requirePermission("content.manage");
  await clearOccurrenceException(actor, eventId, exceptionId);
  updateTag(TAGS.events);
  refresh();
}
