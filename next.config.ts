import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // scripts/dev.mjs (webpack) builds into its own folder so it never shares a cache with
  // `npm run dev` (Turbopack); a mixed .next cache makes the browser reload in a loop.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
