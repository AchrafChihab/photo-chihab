import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain files: N0C serves them directly, no Node process on the hosting. Headers and redirects live in public/.htaccess.
  output: "export",
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    // scripts/optimize-images.mjs writes one file per width for every photo.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [256, 384],
  },
};

export default nextConfig;
