import { prisma } from "@/lib/prisma";
import { requireProjectAccess } from "@/lib/project-access";
import { DocumentForm } from "./document-form";

const CATEGORY_LABEL: Record<string, string> = {
  DRAWING: "Drawing",
  APPLIANCE: "Appliance spec",
  FITTING_INSTRUCTIONS: "Fitting instructions",
  CONTRACT: "Contract / quote",
  OTHER: "Other",
};

export default async function ProjectDocumentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await requireProjectAccess(id);

  const documents = await prisma.document.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "desc" },
    include: { uploader: true, linkedInstructions: true },
  });

  const appliances = documents
    .filter((doc) => doc.category === "APPLIANCE")
    .map((doc) => ({ id: doc.id, title: doc.title }));

  return (
    <div className="max-w-2xl space-y-6">
      {user.role !== "CUSTOMER" && (
        <DocumentForm projectId={id} appliances={appliances} />
      )}

      <div className="space-y-2">
        {documents.length === 0 && (
          <p className="text-sm text-gray-500">No documents yet.</p>
        )}
        {documents.map((doc) => (
          <div key={doc.id} className="rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">{doc.title}</div>
                <div className="text-xs text-gray-500">
                  {CATEGORY_LABEL[doc.category]} &middot; uploaded by{" "}
                  {doc.uploader.name}
                </div>
              </div>
              <div className="flex gap-3 text-sm">
                {doc.filePath && (
                  <a
                    href={`/files/documents/${doc.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    Open file
                  </a>
                )}
                {doc.externalUrl && (
                  <a
                    href={doc.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Open link
                  </a>
                )}
              </div>
            </div>
            {doc.linkedInstructions.length > 0 && (
              <div className="mt-2 text-xs text-gray-500">
                Linked fitting instructions:{" "}
                {doc.linkedInstructions.map((linked) => linked.title).join(", ")}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
