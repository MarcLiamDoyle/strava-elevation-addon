import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { logout } from "./actions";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex-1 flex flex-col">
      <header className="border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <Link href="/projects" className="font-semibold">
          Kitchen Fitters
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-500">
            {user.name} &middot; {user.role}
          </span>
          <form action={logout}>
            <button type="submit" className="text-gray-500 hover:text-black">
              Log out
            </button>
          </form>
        </div>
      </header>
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}
