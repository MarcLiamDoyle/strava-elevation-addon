import { prisma } from "@/lib/prisma";
import { requireProjectAccess } from "@/lib/project-access";
import { postDailyUpdate } from "./actions";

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
      {user.role === "FITTER" && (
        <form
          action={postDailyUpdate}
          encType="multipart/form-data"
          className="space-y-3 rounded-lg border border-gray-200 p-4"
        >
          <input type="hidden" name="projectId" value={id} />
          <textarea
            name="body"
            required
            rows={3}
            placeholder="What happened on site today?"
            className="w-full rounded-md border border-gray-300 p-2 text-sm"
          />
          <div className="flex items-center gap-3">
            <select
              name="statusTag"
              defaultValue="ON_TRACK"
              className="rounded-md border border-gray-300 p-2 text-sm"
            >
              <option value="ON_TRACK">On track</option>
              <option value="DELAY">Delay</option>
              <option value="ISSUE">Issue raised</option>
            </select>
            <input type="file" name="photos" accept="image/*" multiple className="text-sm" />
          </div>
          <button
            type="submit"
            className="rounded-md bg-black text-white px-4 py-2 text-sm hover:bg-gray-800"
          >
            Post update
          </button>
        </form>
      )}

      <div className="space-y-3">
        {updates.length === 0 && (
          <p className="text-sm text-gray-500">No updates posted yet.</p>
        )}
        {updates.map((update) => (
          <div key={update.id} className="rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>
                {update.author.name} &middot;{" "}
                {update.createdAt.toLocaleString()}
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
                  <img
                    key={photo.id}
                    src={`/files/${photo.filePath.replace(/^uploads\//, "")}`}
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
