import type { MetadataRoute } from "next";
import { CITY_PATHS, LANGS } from "@/i18n";
import { BLOG_PATHS } from "@/i18n/blog-posts";
import { alternates, pageUrl } from "@/lib/metadata";
import { MAIN_PATHS } from "@/views/routes";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [...MAIN_PATHS, ...BLOG_PATHS, ...CITY_PATHS.map((p) => `/${p}`)].flatMap((path) =>
    LANGS.map((lang) => ({ url: pageUrl(lang, path), lastModified, alternates: { languages: alternates(path) } })),
  );
}
