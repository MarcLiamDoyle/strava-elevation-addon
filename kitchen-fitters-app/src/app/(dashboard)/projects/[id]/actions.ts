"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form-state";
import { prisma } from "@/lib/prisma";
import { requireProjectAccess } from "@/lib/project-access";
import { MAX_PHOTOS_PER_UPDATE } from "@/lib/upload-types";
import { checkUpload, deleteUploads, saveUpload } from "@/lib/uploads";

const STATUS_TAGS = ["ON_TRACK", "DELAY", "ISSUE"];

export async function postDailyUpdate(
  prev: FormState,
  formData: FormData
): Promise<FormState> {
  const projectId = String(formData.get("projectId") ?? "");
  const { user } = await requireProjectAccess(projectId);
  if (user.role !== "FITTER") {
    throw new Error("Only fitters can post daily updates");
  }

  const body = String(formData.get("body") ?? "").trim();
  const statusTagRaw = String(formData.get("statusTag") ?? "");
  const statusTag = STATUS_TAGS.includes(statusTagRaw) ? statusTagRaw : "ON_TRACK";
  const fail = (message: string): FormState => ({
    status: "error",
    message,
    fields: { body, statusTag },
    key: prev.key + 1,
  });

  if (!body) return fail("Please describe what happened on site today.");

  const photos = formData
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
  if (photos.length > MAX_PHOTOS_PER_UPDATE) {
    return fail(`You can attach up to ${MAX_PHOTOS_PER_UPDATE} photos to one update.`);
  }
  for (const photo of photos) {
    const problem = checkUpload(photo, "photo");
    if (problem) return fail(problem);
  }

  // Save the files first, then create the update and its photos in one write,
  // so a failure never leaves a half-posted update behind.
  const saved: string[] = [];
  try {
    for (const photo of photos) {
      saved.push(await saveUpload(projectId, "photo", photo));
    }
    await prisma.dailyUpdate.create({
      data: {
        projectId,
        authorId: user.id,
        body,
        statusTag,
        photos: { create: saved.map((filePath) => ({ filePath })) },
      },
    });
  } catch (err) {
    await deleteUploads(saved);
    console.error("Failed to post daily update", err);
    return fail("Something went wrong saving the update. Please try again.");
  }

  revalidatePath(`/projects/${projectId}`);
  return { status: "ok", key: prev.key + 1 };
}
