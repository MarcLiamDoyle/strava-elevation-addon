import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET(
  _req: Request,
  ctx: RouteContext<"/files/[...path]">
) {
  const { path: segments } = await ctx.params;
  const [projectId, ...rest] = segments;

  const user = await getCurrentUser();
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const isMember = await prisma.projectMember.findFirst({
    where: { projectId, userId: user.id },
  });
  if (!isMember) {
    return new NextResponse("Not found", { status: 404 });
  }

  const uploadsRoot = path.join(process.cwd(), "uploads");
  const filePath = path.join(uploadsRoot, projectId, ...rest);

  if (!filePath.startsWith(uploadsRoot)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const data = await readFile(filePath);
    return new NextResponse(data);
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
