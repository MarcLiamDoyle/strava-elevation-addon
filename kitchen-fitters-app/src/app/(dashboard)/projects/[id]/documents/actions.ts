"use server";

import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireProjectAccess } from "@/lib/project-access";

const CATEGORIES = [
  "DRAWING",
  "APPLIANCE",
  "FITTING_INSTRUCTIONS",
  "CONTRACT",
  "OTHER",
] as const;

export async function uploadDocument(formData: FormData) {
  const projectId = formData.get("projectId");
  if (typeof projectId !== "string") throw new Error("Missing projectId");

  const { user } = await requireProjectAccess(projectId);
  if (user.role === "CUSTOMER") {
    throw new Error("Customers cannot upload documents");
  }

  const title = formData.get("title");
  if (typeof title !== "string" || !title.trim()) {
    throw new Error("Title is required");
  }

  const categoryRaw = formData.get("category");
  const category = CATEGORIES.includes(categoryRaw as never)
    ? (categoryRaw as string)
    : "OTHER";

  const externalUrlRaw = formData.get("externalUrl");
  const externalUrl =
    typeof externalUrlRaw === "string" && externalUrlRaw.trim()
      ? externalUrlRaw.trim()
      : null;

  const linkToRaw = formData.get("linkTo");
  const linkTo = typeof linkToRaw === "string" && linkToRaw ? linkToRaw : null;

  const file = formData.get("file");
  let filePath: string | null = null;

  if (file instanceof File && file.size > 0) {
    const dir = path.join(process.cwd(), "uploads", projectId, "documents");
    await mkdir(dir, { recursive: true });
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const absPath = path.join(dir, `${Date.now()}-${safeName}`);
    await writeFile(absPath, Buffer.from(await file.arrayBuffer()));
    filePath = path.relative(process.cwd(), absPath);
  }

  await prisma.document.create({
    data: {
      projectId,
      uploaderId: user.id,
      title: title.trim(),
      category: category as never,
      filePath,
      externalUrl,
      ...(linkTo
        ? { linkedFrom: { connect: { id: linkTo } } }
        : {}),
    },
  });

  revalidatePath(`/projects/${projectId}/documents`);
}
