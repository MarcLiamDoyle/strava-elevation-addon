// Shared by server code and the client-side forms, so no Node.js imports here.

export const MAX_PHOTO_MB = 15;
export const MAX_PHOTOS_PER_UPDATE = 6;
export const MAX_DOCUMENT_MB = 25;
// next.config.ts raises the Server Action body limit to 100mb. Keep it above
// MAX_PHOTOS_PER_UPDATE * MAX_PHOTO_MB so these limits are the ones users hit.

type FileType = { mime: string; inline: boolean };

export const PHOTO_TYPES: Record<string, FileType> = {
  ".jpg": { mime: "image/jpeg", inline: true },
  ".jpeg": { mime: "image/jpeg", inline: true },
  ".png": { mime: "image/png", inline: true },
  ".webp": { mime: "image/webp", inline: true },
  ".gif": { mime: "image/gif", inline: true },
};

// Types that aren't shown inline are served as downloads.
export const DOCUMENT_TYPES: Record<string, FileType> = {
  ...PHOTO_TYPES,
  ".pdf": { mime: "application/pdf", inline: true },
  ".doc": { mime: "application/msword", inline: false },
  ".docx": {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    inline: false,
  },
  ".xls": { mime: "application/vnd.ms-excel", inline: false },
  ".xlsx": {
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    inline: false,
  },
  ".dwg": { mime: "application/octet-stream", inline: false },
  ".dxf": { mime: "application/octet-stream", inline: false },
};

// MIME types for photos so phones still offer the camera and photo library.
export const PHOTO_ACCEPT = [
  ...new Set(Object.values(PHOTO_TYPES).map((type) => type.mime)),
].join(",");
export const DOCUMENT_ACCEPT = Object.keys(DOCUMENT_TYPES).join(",");
