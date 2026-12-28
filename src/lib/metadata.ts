import type { Metadata } from "next";
import { dict, href, LANGS, type Lang } from "@/i18n";
import { SITE } from "./constants";

const IMAGE = "/images/og-default.jpg";

export const pageUrl = (lang: Lang, path: string): string => SITE.url + href(lang, path).replace(/^\/$/, "");

/** The same page in every language, for search engines. */
export const alternates = (path: string): Record<string, string> => ({
  ...Object.fromEntries(LANGS.map((l) => [l, pageUrl(l, path)])),
  "x-default": pageUrl("fr", path),
});

export function pageMeta(lang: Lang, path: string, text: { title: string; description: string }): Metadata {
  const title = `${text.title} | ${SITE.name}`;
  const { description } = text;
  const url = pageUrl(lang, path);
  return {
    title,
    description,
    metadataBase: new URL(SITE.url),
    alternates: { canonical: url, languages: alternates(path) },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE.name,
      locale: dict(lang).og,
      type: "website",
      images: [{ url: IMAGE, width: 1200, height: 800, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [IMAGE] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  };
}

export const localBusinessSchema = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE.url}/#business`,
  name: SITE.name,
  description: dict(lang).siteDescription,
  url: SITE.url,
  telephone: SITE.phone,
  email: SITE.email,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Casablanca",
    addressCountry: "MA",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 33.5731,
    longitude: -7.5898,
  },
  logo: `${SITE.url}/images/logo/logo.png`,
  image: `${SITE.url}${IMAGE}`,
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "19:00",
    },
  ],
  sameAs: [SITE.social.instagram, SITE.social.facebook],
  areaServed: {
    "@type": "Country",
    name: "Morocco",
  },
});
