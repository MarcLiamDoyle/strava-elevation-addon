import { prisma } from "@/lib/prisma";
import { requireProjectAccess } from "@/lib/project-access";
import { uploadDocument } from "./actions";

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

  const linkableTargets = documents.filter(
    (doc) => doc.category === "APPLIANCE"
  );

  return (
    <div className="max-w-2xl space-y-6">
      {user.role !== "CUSTOMER" && (
        <form
          action={uploadDocument}
          encType="multipart/form-data"
          className="space-y-3 rounded-lg border border-gray-200 p-4"
        >
          <input type="hidden" name="projectId" value={id} />
          <input
            name="title"
            required
            placeholder="Document title (e.g. Bosch Oven - Fitting Instructions)"
            className="w-full rounded-md border border-gray-300 p-2 text-sm"
          />
          <div className="flex gap-3">
            <select
              name="category"
              defaultValue="DRAWING"
              className="rounded-md border border-gray-300 p-2 text-sm"
            >
              <option value="DRAWING">Drawing</option>
              <option value="APPLIANCE">Appliance spec</option>
              <option value="FITTING_INSTRUCTIONS">Fitting instructions</option>
              <option value="CONTRACT">Contract / quote</option>
              <option value="OTHER">Other</option>
            </select>
            {linkableTargets.length > 0 && (
              <select
                name="linkTo"
                defaultValue=""
                className="rounded-md border border-gray-300 p-2 text-sm"
              >
                <option value="">Not linked to an appliance</option>
                {linkableTargets.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    Link to: {doc.title}
                  </option>
                ))}
              </select>
            )}
          </div>
          <input
            name="externalUrl"
            placeholder="External link (optional, e.g. manufacturer's PDF manual URL)"
            className="w-full rounded-md border border-gray-300 p-2 text-sm"
          />
          <div className="flex items-center gap-3">
            <input type="file" name="file" className="text-sm" />
            <button
              type="submit"
              className="rounded-md bg-black text-white px-4 py-2 text-sm hover:bg-gray-800"
            >
              Add document
            </button>
          </div>
        </form>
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
                    href={`/files/${doc.filePath.replace(/^uploads\//, "")}`}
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
