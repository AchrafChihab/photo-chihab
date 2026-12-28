import { Metadata } from "next";
import { SITE } from "./constants";

interface PageMetaOptions {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
}

export function generateMeta({
  title,
  description,
  path = "",
  image = "/images/og-default.jpg",
  noIndex = false,
}: PageMetaOptions = {}): Metadata {
  const fullTitle = title
    ? `${title} | ${SITE.name}`
    : `${SITE.name}, photographe professionnel à Casablanca`;

  const fullDescription = description ?? SITE.description;
  const url = `${SITE.url}${path}`;

  return {
    title: fullTitle,
    description: fullDescription,
    metadataBase: new URL(SITE.url),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: fullTitle,
      description: fullDescription,
      url,
      siteName: SITE.name,
      locale: SITE.locale,
      type: "website",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: fullDescription,
      images: [image],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true } },
    keywords: [
      "photographe mariage Casablanca",
      "photographe professionnel Maroc",
      "studio photo Casablanca",
      "photographie mariage Maroc",
      "photographe portrait Casablanca",
      "photographie événementielle Maroc",
      "photographe commercial Casablanca",
      "photographe baptême Casablanca",
      "photographe séminaire Casablanca",
      "photos mariage Maroc",
      "reportage photo mariage",
      "photographer Casablanca Morocco",
    ],
  };
}

export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE.url}/#business`,
  name: SITE.name,
  description: SITE.description,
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
  image: `${SITE.url}/images/og-default.jpg`,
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
};
