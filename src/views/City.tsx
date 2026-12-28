import Image from "next/image";
import Link from "next/link";
import CTASection from "@/components/home/CTASection";
import Cities from "@/components/ui/Cities";
import Title from "@/components/ui/Title";
import { cityService, dict, href, type CityPath, type Lang } from "@/i18n";
import { PHOTOS } from "@/lib/photos";
import o from "./opening.module.css";
import s from "./city.module.css";

// One photo per page, by its place in PHOTOS. shortcut: photos of the studio, not of the city, until the owner sends local ones.
const PHOTO: Record<CityPath, number> = {
  "photographe-mariage-casablanca": 8,
  "photographe-mariage-marrakech": 1,
  "photographe-mariage-rabat": 2,
  "photographe-mariage-fes": 9,
  "photographe-mariage-tanger": 4,
  "photographe-mariage-agadir": 0,
  "photographe-mariage-essaouira": 3,
  "photographe-evenement-casablanca": 12,
  "photographe-evenement-marrakech": 11,
  "photographe-evenement-rabat": 12,
};
const HOME_CITY = "casablanca";

export default function City({ lang, path }: { lang: Lang; path: CityPath }) {
  const t = dict(lang);
  const service = cityService(path);
  const { city, intro, tips } = t.city.pages[path];
  const photo = PHOTOS[PHOTO[path]];
  return (
    <div className={o.page}>
      <header className={`wrap ${o.head}`}>
        <Title lines={[t.city[service].h1, t.city.in(city)]} />
        <p className="entre">{intro}</p>
      </header>

      <div className={`wrap ${o.grid} ${s.body}`}>
        <div className={s.photo}>
          <div className="ph deroule derive">
            <Image src={photo.src} width={photo.width} height={photo.height} alt={t.portfolio.photos[PHOTO[path]][0]} sizes="(max-width: 767px) 100vw, 45vw" fetchPriority="high" loading="eager" />
          </div>
        </div>
        <div className={s.text}>
          <ul>
            {tips.map(([title, text]) => (
              <li key={title} className="leve" data-r="">
                <h2>{title}</h2>
                <p>{text}</p>
              </li>
            ))}
          </ul>
          {!path.endsWith(HOME_CITY) && <p className={s.travel}>{t.city.travel}</p>}
          <div className="acts">
            <Link className="btn" href={href(lang, "/contact")}>{t.book}</Link>
            <Link className="btn line" href={href(lang, service === "mariage" ? "/pricing#mariage-premium" : "/services#evenements")}>{t.city[service].link}</Link>
          </div>
        </div>
      </div>

      <section className={`wrap ${s.others}`} aria-labelledby="h-villes">
        <h2 id="h-villes" className="net" data-r="">{t.city.othersTitle}</h2>
        <Cities lang={lang} service="mariage" except={path} />
        <Cities lang={lang} service="evenement" except={path} />
      </section>
      <CTASection lang={lang} />
    </div>
  );
}
