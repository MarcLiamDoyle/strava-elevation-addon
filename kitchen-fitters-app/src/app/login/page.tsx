import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginAs } from "./actions";

const ROLE_LABEL: Record<string, string> = {
  CUSTOMER: "Customer",
  FITTER: "Fitter",
  DESIGNER: "Designer",
  PM: "Project Manager",
};

export default async function LoginPage() {
  // Render per request; otherwise the user list is frozen at build time.
  await connection();
  const users = await prisma.user.findMany({ orderBy: { role: "asc" } });

  return (
    <main className="flex-1 flex items-center justify-center p-8">
      <div className="w-full max-w-sm space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Kitchen Fitters</h1>
          <p className="text-sm text-gray-500">
            Prototype login — pick a user to see their view.
          </p>
        </div>
        <div className="space-y-2">
          {users.length === 0 && (
            <p className="text-sm text-gray-500">
              No users yet. Run <code>npm run setup</code> to create demo
              data.
            </p>
          )}
          {users.map((user) => (
            <form key={user.id} action={loginAs}>
              <input type="hidden" name="userId" value={user.id} />
              <button
                type="submit"
                className="w-full text-left rounded-lg border border-gray-200 px-4 py-3 hover:border-gray-400 transition-colors"
              >
                <div className="font-medium">{user.name}</div>
                <div className="text-xs text-gray-500">
                  {ROLE_LABEL[user.role] ?? user.role}
                </div>
              </button>
            </form>
          ))}
        </div>
      </div>
    </main>
  );
}
