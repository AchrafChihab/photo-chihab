// No texts here: client components import this file, and must not ship three dictionaries.
export const LANGS = ["fr", "ar", "en"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_NAMES: Record<Lang, { name: string; short: string }> = {
  fr: { name: "Français", short: "FR" },
  ar: { name: "العربية", short: "عربي" },
  en: { name: "English", short: "EN" },
};

/** Address of a page in a language. French stays at the root: /services, /ar/services, /en/services. */
export const href = (lang: Lang, path: string): string => (lang === "fr" ? path : `/${lang}${path === "/" ? "" : path}`);

/** The same address without its language. */
export const barePath = (pathname: string): string => pathname.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
