import type { NextConfig } from "next";

/**
 * GITHUB_PAGES=true builds a static export for GitHub Pages, served under
 * /<repo> (https://behiwzad.github.io/decov). Locally the site runs at /.
 */
const pages = process.env.GITHUB_PAGES === "true";
const basePath = pages ? "/decov" : "";

const nextConfig: NextConfig = {
  output: pages ? "export" : undefined,
  basePath: basePath || undefined,
  trailingSlash: pages,
  // there is no image server on static hosting: serve the files as they are
  images: { unoptimized: pages },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
