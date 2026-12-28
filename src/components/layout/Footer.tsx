import Link from "next/link";
import CreditLogo from "@/components/ui/CreditLogo";
import Logo from "@/components/ui/Logo";
import { SITE } from "@/lib/constants";

const LINKS = [
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/pricing", label: "Formules" },
  { href: "/about", label: "À propos" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  return (
    <footer data-r="">
      <div className="wrap">
        <div className="cols">
          <div>
            <Link className="logo" href="/"><Logo /></Link>
            <p>Photographes à Casablanca<br />depuis plus de trente ans.</p>
          </div>
          <ul className="liens">
            {LINKS.map((l) => (
              <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
          <ul>
            <li><a href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phone}</a></li>
            <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href={SITE.social.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li>
          </ul>
        </div>
        <div className="bas">
          <span>© {new Date().getFullYear()} {SITE.name}</span>
          <a className="credit" href="https://ashrafchihab.com" target="_blank" rel="noopener">
            Site créé par <CreditLogo /> Ashraf Chihab
          </a>
        </div>
      </div>
    </footer>
  );
}
