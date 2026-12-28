import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CTASection from "@/components/home/CTASection";
import Title from "@/components/ui/Title";
import { dict, href, type Lang } from "@/i18n";
import { BLOG_POSTS, BLOG_UI, type BlogPostEntry } from "@/i18n/blog-posts";
import s from "./blog.module.css";

export default function BlogPost({ lang, post }: { lang: Lang; post: BlogPostEntry }) {
  const { portfolio } = dict(lang);
  const ui = BLOG_UI[lang];
  const article = post.content[lang];
  const alt = portfolio.photos[post.photo][0];
  const others = BLOG_POSTS.filter((p) => p.slug !== post.slug);

  return (
    <>
      <article className={s.articlePage}>
        <header className={`wrap ${s.articleHeader}`}>
          <Link className={`lien ${s.backLink}`} href={href(lang, "/blog")}>
            <ArrowLeft className={`icon ${s.backIcon}`} aria-hidden="true" />
            {ui.back}
          </Link>
          <p className={s.meta}>{article.readTime}</p>
          <Title lines={[article.title]} />
          <p className={s.lead}>{article.excerpt}</p>
        </header>

        <div className={`wrap ${s.articleMedia}`}>
          <div className="ph">
            <Image
              src={post.src}
              width={post.w}
              height={post.h}
              alt={alt}
              sizes="(max-width: 767px) 100vw, 72vw"
              fetchPriority="high"
              loading="eager"
            />
          </div>
        </div>

        <div className={`wrap ${s.articleBody}`}>
          {article.sections.map((section) => (
            <section key={section.heading} className={s.articleSection}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>
          ))}
        </div>

        <aside className={`wrap ${s.moreWrap}`} aria-label={ui.more}>
          <h2>{ui.more}</h2>
          <ul className={s.moreList}>
            {others.map((other) => (
              <li key={other.slug}>
                <Link href={href(lang, `/blog/${other.slug}`)}>
                  <span>{other.content[lang].title}</span>
                  <span className={s.moreMeta}>{other.content[lang].readTime}</span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </article>
      <CTASection lang={lang} />
    </>
  );
}
