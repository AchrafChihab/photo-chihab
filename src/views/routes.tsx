import type { ReactElement } from "react";
import type { Metadata } from "next";
import ScrollMotion from "@/components/ui/ScrollMotion";
import WhatsApp from "@/components/ui/WhatsApp";
import { CITY_PATHS, cityService, dict, type CityPath, type Dict, type Lang } from "@/i18n";
import { BLOG_PATHS, findBlogPost } from "@/i18n/blog-posts";
import { pageMeta } from "@/lib/metadata";
import About from "./About";
import Blog from "./Blog";
import BlogPost from "./BlogPost";
import City from "./City";
import Contact from "./Contact";
import Home from "./Home";
import Portfolio from "./Portfolio";
import Pricing from "./Pricing";
import Services from "./Services";

type MainPath = keyof Dict["meta"];

const VIEWS: Record<MainPath, (props: { lang: Lang }) => ReactElement> = {
  "/": Home,
  "/services": Services,
  "/portfolio": Portfolio,
  "/pricing": Pricing,
  "/about": About,
  "/blog": Blog,
  "/contact": Contact,
};

export const MAIN_PATHS = Object.keys(VIEWS) as MainPath[];

type Props = { params: Promise<{ page?: string[] }> };
const pathOf = async ({ params }: Props) => `/${((await params).page ?? []).join("/")}`;

/** What the page.tsx of each language exports. */
export const routes = (lang: Lang) => ({
  params: (): { page: string[] }[] => [
    ...MAIN_PATHS.map((p) => ({ page: p === "/" ? [] : [p.slice(1)] })),
    ...BLOG_PATHS.map((p) => ({ page: p.slice(1).split("/") })),
    ...CITY_PATHS.map((p) => ({ page: [p] })),
  ],

  async metadata(props: Props): Promise<Metadata> {
    const path = await pathOf(props);
    const t = dict(lang);
    if (path in VIEWS) return pageMeta(lang, path, t.meta[path as MainPath]);
    if (path.startsWith("/blog/")) {
      const post = findBlogPost(path.slice("/blog/".length))!;
      const article = post.content[lang];
      return pageMeta(lang, path, { title: article.title, description: article.excerpt });
    }
    const slug = path.slice(1) as CityPath;
    const { city, intro } = t.city.pages[slug];
    return pageMeta(lang, path, { title: t.city[cityService(slug)].title(city), description: intro });
  },

  async Page(props: Props): Promise<ReactElement> {
    const path = await pathOf(props);
    const View = VIEWS[path as MainPath];
    const post = path.startsWith("/blog/") ? findBlogPost(path.slice("/blog/".length)) : undefined;
    return (
      <>
        {View ? <View lang={lang} /> : post ? <BlogPost lang={lang} post={post} /> : <City lang={lang} path={path.slice(1) as CityPath} />}
        <WhatsApp lang={lang} path={path} />
        <ScrollMotion key={path} />
      </>
    );
  },
});
