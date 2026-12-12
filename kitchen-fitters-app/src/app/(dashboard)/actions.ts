"use server";

import { redirect } from "next/navigation";
import { clearCurrentUser } from "@/lib/session";

export async function logout() {
  await clearCurrentUser();
  redirect("/login");
}
