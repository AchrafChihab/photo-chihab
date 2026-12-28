import Link from "next/link";
import CTASection from "@/components/home/CTASection";
import FAQSection from "@/components/home/FAQSection";
import Title from "@/components/ui/Title";
import { dict, href, type Dict, type Lang } from "@/i18n";
import QuoteBuilder from "./QuoteBuilder";
import o from "./opening.module.css";
import s from "./pricing.module.css";

type Package = Dict["pricing"]["packages"][number];

const Features = ({ p, two }: { p: Package; two?: boolean }) => (
  <ul className={two ? `${o.lines} ${o.two}` : o.lines} data-r="">
    {p.features.map((f) => (
      <li key={f}>{f}</li>
    ))}
  </ul>
);

export default function Pricing({ lang }: { lang: Lang }) {
  const { pricing: t, dates } = dict(lang);
  const [essentiel, premium, surMesure] = t.packages;
  return (
    <div className={o.page}>
      <header className={`wrap ${o.head}`}>
        <Title lines={t.title} />
        <p className="entre">{t.intro}</p>
      </header>

      <section id={premium.id} aria-labelledby="h-premium">
        <div className={`deroule ${s.band}`}>
          <div className={`wrap ${o.grid}`}>
            <div className={s.lead}>
              <h2 id="h-premium">{premium.name}</h2>
              <p>{premium.description}</p>
            </div>
            <div className={s.detail}>
              <Features p={premium} two />
              <Link className="btn" href={href(lang, "/contact")}>{t.ask}</Link>
            </div>
          </div>
        </div>
      </section>

      <div className={`wrap ${o.grid} ${s.others}`}>
        {[essentiel, surMesure].map((p, i) => (
          <section key={p.id} id={p.id} className={i ? s.large : s.narrow} aria-labelledby={`h-${p.id}`}>
            <div className={s.rule} data-r="">
              <h2 id={`h-${p.id}`} className="net" data-r="">{p.name}</h2>
              <p>{p.description}</p>
              <Features p={p} two={i === 1} />
              <Link className="btn line" href={href(lang, "/contact")}>{t.ask}</Link>
            </div>
          </section>
        ))}
      </div>

      <p className={`wrap ${s.terms}`}>{t.terms}</p>

      <QuoteBuilder t={t.builder} dates={dates} />

      <FAQSection lang={lang} />
      <CTASection lang={lang} />
    </div>
  );
}
