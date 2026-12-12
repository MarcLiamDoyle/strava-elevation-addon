"use server";

import { revalidatePath } from "next/cache";
import { DocCategory } from "@/generated/prisma/enums";
import type { FormState } from "@/lib/form-state";
import { prisma } from "@/lib/prisma";
import { requireProjectAccess } from "@/lib/project-access";
import { checkUpload, deleteUploads, saveUpload } from "@/lib/uploads";

const CATEGORIES: string[] = Object.values(DocCategory);

/** Accepts web addresses with or without "https://"; anything else returns null. */
function normaliseLink(raw: string): string | null {
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(candidate);
    if (url.username || url.password || !url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function uploadDocument(
  prev: FormState,
  formData: FormData
): Promise<FormState> {
  const projectId = String(formData.get("projectId") ?? "");
  const { user } = await requireProjectAccess(projectId);
  if (user.role === "CUSTOMER") {
    throw new Error("Customers cannot upload documents");
  }

  const title = String(formData.get("title") ?? "").trim();
  const categoryRaw = String(formData.get("category") ?? "");
  const category = (
    CATEGORIES.includes(categoryRaw) ? categoryRaw : "OTHER"
  ) as DocCategory;
  const linkInput = String(formData.get("externalUrl") ?? "").trim();
  const linkTo = String(formData.get("linkTo") ?? "");
  const fail = (message: string): FormState => ({
    status: "error",
    message,
    fields: { title, category, externalUrl: linkInput, linkTo },
    key: prev.key + 1,
  });

  if (!title) return fail("Please give the document a title.");

  const externalUrl = linkInput ? normaliseLink(linkInput) : null;
  if (linkInput && !externalUrl) {
    return fail(
      "The link must be a web address, e.g. www.bosch-home.co.uk/manual.pdf"
    );
  }

  if (linkTo) {
    const appliance = await prisma.document.findFirst({
      where: { id: linkTo, projectId, category: "APPLIANCE" },
      select: { id: true },
    });
    if (!appliance) {
      return fail("That appliance isn't in this project any more. Please choose again.");
    }
  }

  const file = formData.get("file");
  const upload = file instanceof File && file.size > 0 ? file : null;
  if (upload) {
    const problem = checkUpload(upload, "document");
    if (problem) return fail(problem);
  }

  let filePath: string | null = null;
  try {
    if (upload) filePath = await saveUpload(projectId, "document", upload);
    await prisma.document.create({
      data: {
        projectId,
        uploaderId: user.id,
        title,
        category,
        filePath,
        externalUrl,
        ...(linkTo ? { linkedFrom: { connect: { id: linkTo } } } : {}),
      },
    });
  } catch (err) {
    if (filePath) await deleteUploads([filePath]);
    console.error("Failed to save document", err);
    return fail("Something went wrong saving the document. Please try again.");
  }

  revalidatePath(`/projects/${projectId}/documents`);
  return { status: "ok", key: prev.key + 1 };
}
