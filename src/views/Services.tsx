import Image from "next/image";
import Link from "next/link";
import CTASection from "@/components/home/CTASection";
import Cities from "@/components/ui/Cities";
import Title from "@/components/ui/Title";
import { dict, href, type Lang } from "@/i18n";
import o from "./opening.module.css";
import s from "./services.module.css";

function Features({ items, two }: { items: readonly string[]; two?: boolean }) {
  return (
    <ul className={two ? `${o.lines} ${o.two}` : o.lines} data-r="">
      {items.map((f) => (
        <li key={f}>{f}</li>
      ))}
    </ul>
  );
}

export default function Services({ lang }: { lang: Lang }) {
  const { services: t, portfolio, book: label } = dict(lang);
  const [mariage, portrait, commercial, evenements] = t.list;
  const alt = (photo: number) => portfolio.photos[photo][0];
  const book = <Link className="btn" href={href(lang, "/contact")}>{label}</Link>;
  return (
    <div className={o.page}>
      <header className={`wrap ${o.head}`}>
        <Title lines={t.title} />
        <p className="entre">{t.intro}</p>
        <nav className="entre" aria-label={t.label}>
          <ul className={s.jump}>
            {t.list.map((x) => (
              <li key={x.slug}>
                <a className="lien" href={`#${x.slug}`}>{x.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <section id={mariage.slug} aria-labelledby="h-mariage">
        <div className="mariage nuit">
          <div className={`fond ${s.settle}`}>
            <Image src="/images/hero/hero-main.jpg" width={1920} height={1280} sizes="100vw" fetchPriority="high" loading="eager" data-par="13.8" alt={alt(8)} />
          </div>
          <div className="wrap">
            <h2 id="h-mariage">{mariage.title}</h2>
            <p>{mariage.description}</p>
          </div>
        </div>
        <div className={`wrap ${s.after}`}>
          <Features items={mariage.features} two />
          {book}
          <Cities lang={lang} service="mariage" />
        </div>
      </section>

      <section id={portrait.slug} className={`wrap ${o.grid} ${s.block}`} aria-labelledby="h-portrait">
        <div className={s.portraitPhoto}>
          <div className="ph gauche derive" data-r="">
            <Image src="/images/services/service-portrait.jpg" width={800} height={1000} sizes="(max-width: 767px) 100vw, 40vw" alt={alt(6)} />
          </div>
        </div>
        <div className={s.portraitText}>
          <h2 id="h-portrait" className="net" data-r="">{portrait.title}</h2>
          <p>{portrait.description}</p>
          <Features items={portrait.features} />
          {book}
        </div>
      </section>

      <section id={commercial.slug} className={`wrap ${o.grid} ${s.block}`} aria-labelledby="h-commercial">
        <div className={s.commercialText}>
          <h2 id="h-commercial" className="net" data-r="">{commercial.title}</h2>
          <p>{commercial.description}</p>
          <Features items={commercial.features} />
          {book}
        </div>
        <div className={s.commercialPhoto}>
          <div className="ph droite derive" data-r="">
            <Image src="/images/portfolio/gallery-05.jpg" width={800} height={1198} sizes="(max-width: 767px) 100vw, 33vw" alt={alt(10)} />
          </div>
        </div>
        <div className={s.small}>
          <div className="ph droite derive" data-r="">
            <Image src="/images/services/service-commercial.jpg" width={800} height={600} sizes="(max-width: 767px) 80vw, 25vw" alt={t.alts.desk} />
          </div>
        </div>
      </section>

      <section id={evenements.slug} className={`wrap ${s.block}`} aria-labelledby="h-evenements">
        <div>
          <div className={s.grow}>
            <Image className={s.wide} src="/images/hero/hero-event.jpg" width={1920} height={1280} sizes="100vw" alt={alt(12)} />
          </div>
        </div>
        <div className={`${o.grid} ${s.under}`}>
          <div className={s.eventText}>
            <h2 id="h-evenements" className="net" data-r="">{evenements.title}</h2>
            <p>{evenements.description}</p>
          </div>
          <div className={s.eventList}>
            <Features items={evenements.features} two />
            {book}
            <Cities lang={lang} service="evenement" />
          </div>
        </div>
      </section>

      <CTASection lang={lang} />
    </div>
  );
}
