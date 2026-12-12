import Link from "next/link";
import { requireProjectAccess } from "@/lib/project-access";

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { project } = await requireProjectAccess(id);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">{project.name}</h1>
        <p className="text-sm text-gray-500">
          {project.address} &middot; {project.status}
        </p>
      </div>
      <nav className="flex gap-4 border-b border-gray-200 text-sm">
        <Link
          href={`/projects/${id}`}
          className="pb-2 border-b-2 border-transparent hover:border-gray-400"
        >
          Daily updates
        </Link>
        <Link
          href={`/projects/${id}/documents`}
          className="pb-2 border-b-2 border-transparent hover:border-gray-400"
        >
          Documents
        </Link>
      </nav>
      {children}
    </div>
  );
}
