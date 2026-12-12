import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Uploads go through Server Actions, whose 1MB default rejects most phone
      // photos and PDF manuals. Keep this above MAX_PHOTOS_PER_UPDATE x
      // MAX_PHOTO_MB (src/lib/upload-types.ts) so users see those friendlier limits.
      bodySizeLimit: "100mb",
    },
  },
};

export default nextConfig;
