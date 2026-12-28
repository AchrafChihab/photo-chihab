import type { CSSProperties } from "react";
import Image from "next/image";
import CTASection from "@/components/home/CTASection";
import Title from "@/components/ui/Title";
import { dict, type Lang } from "@/i18n";
import s from "./blog.module.css";

// The articles are not written yet: nothing links to them until they exist.
// Texts: blog.posts in src/i18n, same order. photo: place in portfolio.photos, for the alternative text.
const POSTS = [
  { src: "/images/portfolio/gallery-01.jpg", w: 800, h: 533, photo: 2 },
  { src: "/images/portfolio/gallery-03.jpg", w: 1200, h: 831, photo: 5 },
  { src: "/images/services/service-portrait.jpg", w: 800, h: 1000, photo: 6 },
  { src: "/images/portfolio/gallery-05.jpg", w: 800, h: 1198, photo: 10 },
];

export default function Blog({ lang }: { lang: Lang }) {
  const { blog: t, portfolio } = dict(lang);
  const [first, ...others] = POSTS.map((p, i) => ({ ...p, title: t.posts[i][0], excerpt: t.posts[i][1], alt: portfolio.photos[p.photo][0] }));
  return (
    <>
      <div className={s.page}>
        <header className={`wrap ${s.opening}`}>
          <Title lines={t.title} className="souligne" />
          <p className="entre">{t.intro}</p>
        </header>

        <div className="wrap">
          <article className={s.first}>
            <div>
              <div className="ph deroule derive">
                <Image src={first.src} width={first.w} height={first.h} alt={first.alt} sizes="(max-width: 767px) 100vw, 58vw" fetchPriority="high" loading="eager" />
              </div>
            </div>
            <div>
              <h2 className="entre">{first.title}</h2>
              <p>{first.excerpt}</p>
              <p className={s.soon}>{t.soon}</p>
            </div>
          </article>

          <ul className={s.rows}>
            {others.map((p, i) => (
              <li key={p.src} data-r="" style={{ "--d": `${i * 0.14}s` } as CSSProperties}>
                <h3>{p.title}</h3>
                <div>
                  <p>{p.excerpt}</p>
                  <p className={s.soon}>{t.soon}</p>
                </div>
                <Image className={s.thumb} src={p.src} width={p.w} height={p.h} alt={p.alt} sizes="(max-width: 767px) 40vw, 17vw" />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <CTASection lang={lang} />
    </>
  );
}
