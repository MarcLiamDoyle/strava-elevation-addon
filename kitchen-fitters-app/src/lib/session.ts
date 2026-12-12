import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "kf_uid";

export async function getCurrentUser() {
  const uid = (await cookies()).get(COOKIE_NAME)?.value;
  if (!uid) return null;
  return prisma.user.findUnique({ where: { id: uid } });
}

export async function setCurrentUser(userId: string) {
  (await cookies()).set(COOKIE_NAME, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
}

export async function clearCurrentUser() {
  (await cookies()).delete(COOKIE_NAME);
}
