"use client";

/** Photos in public/images: the original in development, the resized WebP made by scripts/optimize-images.mjs once built. */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (process.env.NODE_ENV !== "production") return `${src}?w=${width}`;
  return `/_img${src.replace(/\.\w+$/, "")}-${width}.webp`;
}
