"use server";

import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireProjectAccess } from "@/lib/project-access";

const STATUS_TAGS = ["ON_TRACK", "DELAY", "ISSUE"] as const;

export async function postDailyUpdate(formData: FormData) {
  const projectId = formData.get("projectId");
  if (typeof projectId !== "string") throw new Error("Missing projectId");

  const { user } = await requireProjectAccess(projectId);
  if (user.role !== "FITTER") {
    throw new Error("Only fitters can post daily updates");
  }

  const body = formData.get("body");
  if (typeof body !== "string" || !body.trim()) {
    throw new Error("Update text is required");
  }

  const statusTagRaw = formData.get("statusTag");
  const statusTag = STATUS_TAGS.includes(statusTagRaw as never)
    ? (statusTagRaw as string)
    : "ON_TRACK";

  const update = await prisma.dailyUpdate.create({
    data: { projectId, authorId: user.id, body: body.trim(), statusTag },
  });

  const photos = formData
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (photos.length > 0) {
    const dir = path.join(process.cwd(), "uploads", projectId, "updates", update.id);
    await mkdir(dir, { recursive: true });

    for (const photo of photos) {
      const safeName = photo.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
      const filePath = path.join(dir, `${Date.now()}-${safeName}`);
      await writeFile(filePath, Buffer.from(await photo.arrayBuffer()));
      await prisma.photo.create({
        data: {
          dailyUpdateId: update.id,
          filePath: path.relative(process.cwd(), filePath),
        },
      });
    }
  }

  revalidatePath(`/projects/${projectId}`);
}
