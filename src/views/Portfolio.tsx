import CTASection from "@/components/home/CTASection";
import Title from "@/components/ui/Title";
import { dict, type Lang } from "@/i18n";
import Gallery from "./Gallery";
import s from "./portfolio.module.css";

export default function Portfolio({ lang }: { lang: Lang }) {
  const { portfolio: t, dir } = dict(lang);
  return (
    <>
      <div className={s.page}>
        <header className={`wrap ${s.opening}`}>
          <Title lines={t.title} />
          <p className="entre">{t.intro}</p>
        </header>
        <Gallery t={t.ui} stories={t.stories} texts={t.photos} rtl={dir === "rtl"} />
      </div>
      <CTASection lang={lang} />
    </>
  );
}
