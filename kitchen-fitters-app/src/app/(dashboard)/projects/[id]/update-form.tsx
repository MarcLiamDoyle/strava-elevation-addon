"use client";

import { useActionState } from "react";
import { initialFormState } from "@/lib/form-state";
import {
  MAX_PHOTO_MB,
  MAX_PHOTOS_PER_UPDATE,
  PHOTO_ACCEPT,
} from "@/lib/upload-types";
import { postDailyUpdate } from "./actions";

export function DailyUpdateForm({ projectId }: { projectId: string }) {
  const [state, formAction, pending] = useActionState(
    postDailyUpdate,
    initialFormState
  );
  const fields = state.status === "error" ? state.fields : undefined;

  return (
    // The key changes after every submission: the form starts empty after a
    // successful post, or refilled with what was typed after an error.
    <form
      key={state.key}
      action={formAction}
      className="space-y-3 rounded-lg border border-gray-200 p-4"
    >
      <input type="hidden" name="projectId" value={projectId} />
      <textarea
        name="body"
        required
        rows={3}
        defaultValue={fields?.body}
        placeholder="What happened on site today?"
        className="w-full rounded-md border border-gray-300 p-2 text-sm"
      />
      <div className="flex flex-wrap items-center gap-3">
        <select
          name="statusTag"
          defaultValue={fields?.statusTag ?? "ON_TRACK"}
          className="rounded-md border border-gray-300 p-2 text-sm"
        >
          <option value="ON_TRACK">On track</option>
          <option value="DELAY">Delay</option>
          <option value="ISSUE">Issue raised</option>
        </select>
        <input
          type="file"
          name="photos"
          accept={PHOTO_ACCEPT}
          multiple
          className="text-sm"
        />
      </div>
      <p className="text-xs text-gray-500">
        Photos: JPG, PNG, WebP or GIF, up to {MAX_PHOTO_MB}MB each,{" "}
        {MAX_PHOTOS_PER_UPDATE} per update.
      </p>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-red-600">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-black text-white px-4 py-2 text-sm hover:bg-gray-800 disabled:opacity-50"
      >
        {pending ? "Posting…" : "Post update"}
      </button>
    </form>
  );
}
