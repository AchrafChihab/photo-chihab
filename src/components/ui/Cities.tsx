import Link from "next/link";
import { CITY_PATHS, cityService, dict, href, type CityPath, type CityService, type Lang } from "@/i18n";

/** Links to the pages of one service, city by city. */
export default function Cities({ lang, service, except }: { lang: Lang; service: CityService; except?: CityPath }) {
  const { city } = dict(lang);
  return (
    <nav className="villes" aria-label={city[service].h1}>
      <p>{city[service].h1}</p>
      <ul>
        {CITY_PATHS.filter((p) => cityService(p) === service && p !== except).map((p) => (
          <li key={p}><Link className="lien" href={href(lang, `/${p}`)}>{city.in(city.pages[p].city)}</Link></li>
        ))}
      </ul>
    </nav>
  );
}
