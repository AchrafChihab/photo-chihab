import { ar } from "./ar";
import { en } from "./en";
import { fr, type Dict } from "./fr";
import type { Lang } from "./lang";

export type { Dict };
export * from "./lang";

const DICTS: Record<Lang, Dict> = { fr, ar, en };
export const dict = (lang: Lang): Dict => DICTS[lang];

export type CityPath = keyof Dict["city"]["pages"];
export type CityService = "mariage" | "evenement";
export const CITY_PATHS = Object.keys(fr.city.pages) as CityPath[];
export const cityService = (path: CityPath): CityService => (path.startsWith("photographe-mariage-") ? "mariage" : "evenement");
