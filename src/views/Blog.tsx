import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import CTASection from "@/components/home/CTASection";
import Title from "@/components/ui/Title";
import { dict, href, type Lang } from "@/i18n";
import { BLOG_POSTS, BLOG_UI } from "@/i18n/blog-posts";
import s from "./blog.module.css";

export default function Blog({ lang }: { lang: Lang }) {
  const { blog: t, portfolio } = dict(lang);
  const ui = BLOG_UI[lang];
  const [first, ...others] = BLOG_POSTS.map((p) => ({
    ...p,
    title: p.content[lang].title,
    excerpt: p.content[lang].excerpt,
    readTime: p.content[lang].readTime,
    alt: portfolio.photos[p.photo][0],
  }));

  return (
    <>
      <div className={s.page}>
        <header className={`wrap ${s.opening}`}>
          <Title lines={t.title} className="souligne" />
          <p className="entre">{t.intro}</p>
        </header>

        <div className="wrap">
          <article className={s.first}>
            <Link href={href(lang, `/blog/${first.slug}`)} className="ph deroule derive">
              <Image
                src={first.src}
                width={first.w}
                height={first.h}
                alt={first.alt}
                sizes="(max-width: 767px) 100vw, 58vw"
                fetchPriority="high"
                loading="eager"
              />
            </Link>
            <div>
              <h2 className="entre">
                <Link className={s.headingLink} href={href(lang, `/blog/${first.slug}`)}>{first.title}</Link>
              </h2>
              <p>{first.excerpt}</p>
              <p className={s.soon}>
                <Link className="lien" href={href(lang, `/blog/${first.slug}`)}>{ui.read}</Link>
                <span> · {first.readTime}</span>
              </p>
            </div>
          </article>

          <ul className={s.rows}>
            {others.map((p, i) => (
              <li key={p.slug} data-r="" style={{ "--d": `${i * 0.14}s` } as CSSProperties}>
                <h3>
                  <Link className={s.headingLink} href={href(lang, `/blog/${p.slug}`)}>{p.title}</Link>
                </h3>
                <div>
                  <p>{p.excerpt}</p>
                  <p className={s.soon}>
                    <Link className="lien" href={href(lang, `/blog/${p.slug}`)}>{ui.read}</Link>
                    <span> · {p.readTime}</span>
                  </p>
                </div>
                <Link href={href(lang, `/blog/${p.slug}`)} className={s.thumbLink}>
                  <Image
                    className={s.thumb}
                    src={p.src}
                    width={p.w}
                    height={p.h}
                    alt={p.alt}
                    sizes="(max-width: 767px) 40vw, 17vw"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <CTASection lang={lang} />
    </>
  );
}
