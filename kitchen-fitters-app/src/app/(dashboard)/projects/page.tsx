import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export default async function ProjectsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const projects = await prisma.project.findMany({
    where: { members: { some: { userId: user.id } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-xl font-semibold">Your projects</h1>
      {projects.length === 0 && (
        <p className="text-sm text-gray-500">You&apos;re not on any projects yet.</p>
      )}
      <div className="space-y-2">
        {projects.map((project) => (
          <Link
            key={project.id}
            href={`/projects/${project.id}`}
            className="block rounded-lg border border-gray-200 px-4 py-3 hover:border-gray-400 transition-colors"
          >
            <div className="font-medium">{project.name}</div>
            <div className="text-xs text-gray-500">
              {project.address} &middot; {project.status}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
