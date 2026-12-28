import type { CSSProperties } from "react";
import Image from "next/image";
import CTASection from "@/components/home/CTASection";
import Words from "@/components/ui/Words";
import Title from "@/components/ui/Title";
import Cities from "@/components/ui/Cities";
import { dict, type Lang } from "@/i18n";
import o from "./opening.module.css";
import s from "./about.module.css";

export default function About({ lang }: { lang: Lang }) {
  const t = dict(lang).about;
  return (
    <div className={o.page}>
      <header className={`wrap ${o.head}`}>
        <Title lines={t.title} />
        <p className="entre">{t.intro}</p>
      </header>

      <div className={`wrap ${o.grid} ${s.intro}`}>
        <div className={s.statement}>
          <p className="d mots"><Words text={t.statement[0]} /><em><Words text={t.statement[1]} from={t.statement[0].split(" ").length} /></em></p>
        </div>
        <div className={`nb deroule ${s.gear}`}>
          <Image src="/images/team/studio-behind-scenes.jpg" width={1200} height={1500} sizes="(max-width: 767px) 100vw, 40vw" fetchPriority="high" loading="eager" alt={t.gearAlt} />
        </div>
      </div>

      <section className={s.band} aria-labelledby="h-mariages">
        <div className="wrap">
          <h2 id="h-mariages" className={s.light}><Words text={t.band} /></h2>
        </div>
      </section>

      <section className={`wrap ${s.values}`} aria-labelledby="h-valeurs">
        <h2 id="h-valeurs" className="net" data-r="">{t.valuesTitle}</h2>
        <ul className={o.two}>
          {t.values.map(([title, text], i) => (
            <li key={title} className="leve" data-r="" style={{ "--d": `${(i % 2) * 0.12}s` } as CSSProperties}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={`wrap ${o.grid} ${s.country}`} aria-labelledby="h-maroc">
        <div className={s.camera}><div className="nb net derive" data-r="">
          <Image src="/images/team/photographer-main.jpg" width={800} height={533} sizes="(max-width: 767px) 100vw, 45vw" alt={t.cameraAlt} />
        </div></div>
        <div className={s.where}>
          <h2 id="h-maroc" className="net" data-r="">{t.countryTitle}</h2>
          <p>{t.countryText}</p>
          <Cities lang={lang} service="mariage" />
        </div>
      </section>

      <CTASection lang={lang} />
    </div>
  );
}
