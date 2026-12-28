import Link from "next/link";
import { dict, href, type Lang } from "@/i18n";
import { SITE } from "@/lib/constants";

export default function CTASection({ lang }: { lang: Lang }) {
  const t = dict(lang);
  return (
    <div className="douce">
      <section className="fin wrap" aria-labelledby="h-fin">
        <div>
          <h2 id="h-fin" className="ph haut" data-r="">{t.cta.title}</h2>
        </div>
        <p className="leve" data-r="">{t.cta.text}</p>
        <div className="acts leve" data-r="">
          <Link className="btn" href={href(lang, "/contact")}>{t.book}</Link>
          <a className="btn line" href={SITE.social.whatsapp} target="_blank" rel="noopener noreferrer">{t.write}</a>
        </div>
      </section>
    </div>
  );
}
