import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireProjectAccess } from "@/lib/project-access";
import { DailyUpdateForm } from "./update-form";

const STATUS_LABEL: Record<string, string> = {
  ON_TRACK: "On track",
  DELAY: "Delay",
  ISSUE: "Issue raised",
};

const STATUS_COLOR: Record<string, string> = {
  ON_TRACK: "bg-green-100 text-green-800",
  DELAY: "bg-amber-100 text-amber-800",
  ISSUE: "bg-red-100 text-red-800",
};

export default async function ProjectUpdatesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await requireProjectAccess(id);

  const updates = await prisma.dailyUpdate.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "desc" },
    include: { author: true, photos: true },
  });

  return (
    <div className="max-w-2xl space-y-6">
      {user.role === "FITTER" && <DailyUpdateForm projectId={id} />}

      <div className="space-y-3">
        {updates.length === 0 && (
          <p className="text-sm text-gray-500">No updates posted yet.</p>
        )}
        {updates.map((update) => (
          <div key={update.id} className="rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>
                {update.author.name} &middot; {formatDateTime(update.createdAt)}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 ${STATUS_COLOR[update.statusTag] ?? ""}`}
              >
                {STATUS_LABEL[update.statusTag] ?? update.statusTag}
              </span>
            </div>
            <p className="mt-2 text-sm">{update.body}</p>
            {update.photos.length > 0 && (
              <div className="mt-3 flex gap-2 flex-wrap">
                {update.photos.map((photo) => (
                  // A plain <img> on purpose: next/image would fetch the file
                  // without the viewer's cookie, and /files checks membership.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={photo.id}
                    src={`/files/photos/${photo.id}`}
                    alt=""
                    className="h-24 w-24 object-cover rounded-md border border-gray-200"
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
