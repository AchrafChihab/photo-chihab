import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import HeroWalk from "@/components/home/HeroWalk";
import Camera from "@/components/ui/Camera";
import FAQSection from "@/components/home/FAQSection";
import CTASection from "@/components/home/CTASection";
import { dict, href, type Lang } from "@/i18n";

// Texts: home.others in src/i18n, same order.
const OTHERS = [
  { slug: "portrait-famille", src: "/images/services/service-portrait.jpg", w: 800, h: 1000, photo: 6 },
  { slug: "commercial-produit", src: "/images/portfolio/gallery-05.jpg", w: 800, h: 1198, photo: 10 },
  { slug: "evenements", src: "/images/hero/hero-event.jpg", w: 1920, h: 1280, photo: 12 },
];

const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default function Home({ lang }: { lang: Lang }) {
  const all = dict(lang);
  const t = all.home;
  const alt = (photo: number) => all.portfolio.photos[photo][0];
  const [first, ...others] = t.reviews;
  return (
    <>
      <HeroWalk lang={lang} t={all.hero} portfolio={all.portfolio} book={all.book} />

      <section className="studio wrap" aria-labelledby="h-studio">
        <div className="duo">
          <div className="ph haut nb g" data-r="">
            <Image src="/images/portfolio/gallery-01.jpg" width={800} height={533} sizes="(max-width: 767px) 125vw, 70vw" style={{ objectPosition: "42% 50%" }} alt={t.studioAlts[0]} />
          </div>
          <div className="ph haut p" data-r="" style={delay(0.18)}>
            <Image src="/images/portfolio/gallery-09.jpg" width={800} height={534} sizes="(max-width: 767px) 70vw, 40vw" style={{ objectPosition: "30% 50%" }} alt={t.studioAlts[1]} />
          </div>
        </div>
        <div className="txt leve" data-r="">
          <h2 id="h-studio">{t.studioTitle}</h2>
          <p>{t.studioText}</p>
          <Link className="lien" href={href(lang, "/about")}>{t.studioLink}</Link>
        </div>
      </section>

      <div className="objectif">
        <section className="mariage nuit" aria-labelledby="h-mar">
          <div className="fond">
            <Image src="/images/hero/hero-main.jpg" width={1920} height={1280} sizes="100vw" data-par="13.8" alt={alt(8)} />
          </div>
          <div className="wrap">
            <h2 id="h-mar">{t.weddingTitle}</h2>
            <p>{t.weddingText}</p>
            <Link className="btn" href={href(lang, "/services#mariage")}>{t.weddingLink}</Link>
          </div>
          <Camera cover />
        </section>
      </div>

      <section className="wrap" aria-label={t.othersLabel}>
        <ul className="autres">
          {OTHERS.map((s, i) => (
            <li key={s.slug}>
              <div>
                <div className="ph" data-r="" style={delay(i * 0.12)}>
                  <Image src={s.src} width={s.w} height={s.h} alt={alt(s.photo)} sizes="(max-width: 767px) 100vw, 45vw" />
                </div>
              </div>
              <h3>{t.others[i].title}</h3>
              <p>{t.others[i].text}</p>
              <Link className="lien" href={href(lang, `/services#${s.slug}`)}>{t.others[i].link}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mur" aria-labelledby="h-mur">
        <div className="g">
          <figure className="a">
            <div className="ph gauche" data-r="">
              <Image data-par="10.7" src="/images/hero/hero-portrait.jpg" width={1920} height={1282} sizes="(max-width: 767px) 100vw, 66vw" alt={alt(0)} />
            </div>
            <figcaption>{t.wall[0]}</figcaption>
          </figure>
          <figure className="b">
            <div className="ph haut" data-r="">
              <Image src="/images/portfolio/gallery-04.jpg" width={800} height={1200} sizes="(max-width: 767px) 82vw, 33vw" alt={alt(9)} />
            </div>
            <figcaption>{t.wall[1]}</figcaption>
          </figure>
          <div className="t">
            <h2 id="h-mur">{t.wallTitle}</h2>
            <Link className="btn line" href={href(lang, "/portfolio")}>{all.hero.portfolio}</Link>
          </div>
          <figure className="e">
            <div className="ph droite" data-r="">
              <Image src="/images/portfolio/gallery-07.jpg" width={800} height={1035} sizes="(max-width: 767px) 100vw, 33vw" alt={alt(7)} />
            </div>
            <figcaption>{t.wall[2]}</figcaption>
          </figure>
        </div>
      </section>

      <section className="avis wrap" aria-labelledby="h-avis">
        <h2 id="h-avis" className="sr-only">{t.reviewsLabel}</h2>
        <blockquote className="un leve" data-r="">
          {t.quote(first.text)}<cite>{first.name}<span>{first.service}</span></cite>
        </blockquote>
        <div className="reste">
          {others.map((r, i) => (
            <blockquote key={r.name} className="leve" data-r="" style={delay(i * 0.1)}>
              {t.quote(r.text)}<cite>{r.name}<span>{r.service}</span></cite>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="tarifs wrap" aria-labelledby="h-tar">
        <h2 id="h-tar">{t.packagesTitle}</h2>
        <ul>
          {all.pricing.packages.map((p, i) => (
            <li key={p.id} data-r="" style={delay(i * 0.14)}>
              <Link href={href(lang, `/pricing#${p.id}`)}>
                <h3>{p.name}</h3>
                <p>{p.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="lien" href={href(lang, "/pricing")}>{t.packagesLink}</Link>
      </section>

      <FAQSection lang={lang} />
      <CTASection lang={lang} />
    </>
  );
}
