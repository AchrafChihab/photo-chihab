import { Mail, MapPin, Phone } from "lucide-react";
import { SITE } from "@/lib/constants";
import Title from "@/components/ui/Title";
import { dict, type Lang } from "@/i18n";
import ContactForm from "./ContactForm";
import s from "./contact.module.css";

export default function Contact({ lang }: { lang: Lang }) {
  const { contact: t, write, address, dates } = dict(lang);
  return (
    <div className={s.page}>
      <header className={`wrap ${s.opening}`}>
        <Title lines={t.title} className="souligne" />
        <p className="entre">{t.intro}</p>
      </header>

      <div className={`wrap ${s.layout}`}>
        <div className={`entre ${s.wa}`}>
          <a className="btn line" href={SITE.social.whatsapp} target="_blank" rel="noopener noreferrer">{write}</a>
        </div>

        <div className={s.main}>
          <ContactForm t={t.form} dates={dates} />
        </div>

        <aside className={`entre ${s.aside}`} aria-label={t.label}>
          <ul>
            <li><Phone className="icon" aria-hidden="true" /><a className="lien" href={`tel:${SITE.phone.replace(/\s/g, "")}`}><bdi dir="ltr">{SITE.phone}</bdi></a></li>
            <li><Mail className="icon" aria-hidden="true" /><a className="lien" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><MapPin className="icon" aria-hidden="true" /><span>{address}</span></li>
          </ul>
          <p>{t.hours}</p>
          <h2>{t.nextTitle}</h2>
          {t.next.map((step) => <p key={step}>{step}</p>)}
        </aside>
      </div>
    </div>
  );
}
