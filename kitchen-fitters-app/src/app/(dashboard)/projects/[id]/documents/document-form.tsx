"use client";

import { useActionState } from "react";
import { initialFormState } from "@/lib/form-state";
import { DOCUMENT_ACCEPT, MAX_DOCUMENT_MB } from "@/lib/upload-types";
import { uploadDocument } from "./actions";

type Appliance = { id: string; title: string };

export function DocumentForm({
  projectId,
  appliances,
}: {
  projectId: string;
  appliances: Appliance[];
}) {
  const [state, formAction, pending] = useActionState(
    uploadDocument,
    initialFormState
  );
  const fields = state.status === "error" ? state.fields : undefined;

  return (
    // The key changes after every submission: the form starts empty after a
    // successful upload, or refilled with what was typed after an error.
    <form
      key={state.key}
      action={formAction}
      className="space-y-3 rounded-lg border border-gray-200 p-4"
    >
      <input type="hidden" name="projectId" value={projectId} />
      <input
        name="title"
        required
        defaultValue={fields?.title}
        placeholder="Document title (e.g. Bosch Oven - Fitting Instructions)"
        className="w-full rounded-md border border-gray-300 p-2 text-sm"
      />
      <div className="flex flex-wrap gap-3">
        <select
          name="category"
          defaultValue={fields?.category ?? "DRAWING"}
          className="rounded-md border border-gray-300 p-2 text-sm"
        >
          <option value="DRAWING">Drawing</option>
          <option value="APPLIANCE">Appliance spec</option>
          <option value="FITTING_INSTRUCTIONS">Fitting instructions</option>
          <option value="CONTRACT">Contract / quote</option>
          <option value="OTHER">Other</option>
        </select>
        {appliances.length > 0 && (
          <select
            name="linkTo"
            defaultValue={fields?.linkTo ?? ""}
            className="rounded-md border border-gray-300 p-2 text-sm"
          >
            <option value="">Not linked to an appliance</option>
            {appliances.map((doc) => (
              <option key={doc.id} value={doc.id}>
                Link to: {doc.title}
              </option>
            ))}
          </select>
        )}
      </div>
      <input
        name="externalUrl"
        inputMode="url"
        defaultValue={fields?.externalUrl}
        placeholder="Link (optional), e.g. www.bosch-home.co.uk/manual.pdf"
        className="w-full rounded-md border border-gray-300 p-2 text-sm"
      />
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="file"
          name="file"
          accept={DOCUMENT_ACCEPT}
          className="text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-black text-white px-4 py-2 text-sm hover:bg-gray-800 disabled:opacity-50"
        >
          {pending ? "Uploading…" : "Add document"}
        </button>
      </div>
      <p className="text-xs text-gray-500">
        Files: PDF, images, Word, Excel or DWG/DXF drawings, up to{" "}
        {MAX_DOCUMENT_MB}MB.
      </p>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-red-600">
          {state.message}
        </p>
      )}
    </form>
  );
}
