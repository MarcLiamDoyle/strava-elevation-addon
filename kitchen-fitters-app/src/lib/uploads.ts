import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import {
  DOCUMENT_TYPES,
  MAX_DOCUMENT_MB,
  MAX_PHOTO_MB,
  PHOTO_TYPES,
} from "@/lib/upload-types";

export const UPLOADS_ROOT = path.join(process.cwd(), "uploads");

const RULES = {
  photo: { types: PHOTO_TYPES, maxMb: MAX_PHOTO_MB, folder: "photos" },
  document: { types: DOCUMENT_TYPES, maxMb: MAX_DOCUMENT_MB, folder: "documents" },
} as const;

export type UploadKind = keyof typeof RULES;

/** Returns a message for the user if the file can't be accepted, otherwise null. */
export function checkUpload(file: File, kind: UploadKind): string | null {
  const { types, maxMb } = RULES[kind];
  if (!types[path.extname(file.name).toLowerCase()]) {
    const allowed = Object.keys(types)
      .map((ext) => ext.slice(1).toUpperCase())
      .join(", ");
    return `"${file.name}" can't be uploaded here. Allowed file types: ${allowed}.`;
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `"${file.name}" is too large. The limit is ${maxMb}MB per file.`;
  }
  return null;
}

/** Saves the file and returns its stored path: "uploads/<projectId>/<folder>/<name>". */
export async function saveUpload(projectId: string, kind: UploadKind, file: File) {
  const folder = RULES[kind].folder;
  await mkdir(path.join(UPLOADS_ROOT, projectId, folder), { recursive: true });
  // The random prefix keeps names unique; the tail keeps the original name and extension.
  const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-100);
  const name = `${randomUUID()}-${safeName}`;
  await writeFile(
    path.join(UPLOADS_ROOT, projectId, folder, name),
    Buffer.from(await file.arrayBuffer())
  );
  return path.join("uploads", projectId, folder, name);
}

/** Absolute path for a stored path, or null if it would point outside uploads/. */
export function resolveUpload(storedPath: string): string | null {
  const absPath = path.join(UPLOADS_ROOT, path.relative("uploads", storedPath));
  return absPath.startsWith(UPLOADS_ROOT + path.sep) ? absPath : null;
}

export async function deleteUploads(storedPaths: string[]) {
  await Promise.all(
    storedPaths.map((storedPath) => {
      const absPath = resolveUpload(storedPath);
      return absPath ? unlink(absPath).catch(() => {}) : undefined;
    })
  );
}

/** How a stored file should be served, based on its extension (checked at upload). */
export function servingInfo(absPath: string) {
  const type = DOCUMENT_TYPES[path.extname(absPath).toLowerCase()];
  return {
    mime: type?.mime ?? "application/octet-stream",
    inline: type?.inline ?? false,
    // Stored names are "<uuid>-<original name>"; offer the original name.
    downloadName: path.basename(absPath).replace(/^[0-9a-f-]{36}-/, ""),
  };
}
