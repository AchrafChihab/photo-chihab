import Link from "next/link";
import CreditLogo from "@/components/ui/CreditLogo";
import Logo from "@/components/ui/Logo";
import { dict, href, LANG_NAMES, LANGS, type Lang } from "@/i18n";
import { SITE } from "@/lib/constants";

const PAGES = ["services", "portfolio", "pricing", "about", "blog", "contact"] as const;

export default function Footer({ lang }: { lang: Lang }) {
  const t = dict(lang);
  return (
    <footer data-r="">
      <div className="wrap">
        <div className="cols">
          <div>
            <Link className="logo" dir="ltr" href={href(lang, "/")}><Logo /></Link>
            <p>{t.footer.line}</p>
          </div>
          <ul className="liens">
            {PAGES.map((page) => (
              <li key={page}><Link href={href(lang, `/${page}`)}>{t.nav[page]}</Link></li>
            ))}
          </ul>
          <ul>
            <li><a href={`tel:${SITE.phone.replace(/\s/g, "")}`}><bdi dir="ltr">{SITE.phone}</bdi></a></li>
            <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href={SITE.social.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li>
            {/* A PHP program, not a page of this site: a plain link. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <li><a href="/galerie" data-plein="">{t.footer.clients}</a></li>
          </ul>
        </div>
        <div className="bas">
          <span>© {new Date().getFullYear()} {SITE.name}</span>
          <ul className="langues" aria-label={t.nav.languages}>
            {LANGS.filter((l) => l !== lang).map((l) => (
              <li key={l}><a href={href(l, "/")} hrefLang={l} lang={l} data-plein="">{LANG_NAMES[l].name}</a></li>
            ))}
          </ul>
          <a className="credit" href="https://ashrafchihab.com" target="_blank" rel="noopener">
            {t.footer.credit} <CreditLogo /> <bdi>Ashraf Chihab</bdi>
          </a>
        </div>
      </div>
    </footer>
  );
}
