import { readFile } from "fs/promises";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { resolveUpload, servingInfo } from "@/lib/uploads";

// Files are looked up by record id, so no part of the URL is ever used as a path.
async function findUpload(kind: string, id: string) {
  if (kind === "photos") {
    const photo = await prisma.photo.findUnique({
      where: { id },
      select: { filePath: true, dailyUpdate: { select: { projectId: true } } },
    });
    return photo && { filePath: photo.filePath, projectId: photo.dailyUpdate.projectId };
  }
  if (kind === "documents") {
    const doc = await prisma.document.findUnique({
      where: { id },
      select: { filePath: true, projectId: true },
    });
    return doc?.filePath ? { filePath: doc.filePath, projectId: doc.projectId } : null;
  }
  return null;
}

export async function GET(
  _req: Request,
  ctx: RouteContext<"/files/[kind]/[id]">
) {
  const { kind, id } = await ctx.params;

  const user = await getCurrentUser();
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const upload = await findUpload(kind, id);
  const isMember =
    upload &&
    (await prisma.projectMember.findFirst({
      where: { projectId: upload.projectId, userId: user.id },
    }));
  if (!upload || !isMember) {
    return new NextResponse("Not found", { status: 404 });
  }

  const absPath = resolveUpload(upload.filePath);
  const data = absPath ? await readFile(absPath).catch(() => null) : null;
  if (!absPath || !data) {
    return new NextResponse("Not found", { status: 404 });
  }

  const { mime, inline, downloadName } = servingInfo(absPath);
  return new NextResponse(data, {
    headers: {
      "Content-Type": mime,
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${downloadName}"`,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
