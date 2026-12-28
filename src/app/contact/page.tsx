import { Mail, MapPin, Phone } from "lucide-react";
import { SITE } from "@/lib/constants";
import { generateMeta } from "@/lib/metadata";
import ContactForm from "./ContactForm";
import s from "./contact.module.css";

export const metadata = generateMeta({
  title: "Contact et réservation",
  description:
    "Réservez votre date auprès d’un studio photo de Casablanca : formulaire envoyé par WhatsApp, téléphone et e-mail.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className={s.page}>
      <header className={`wrap ${s.opening}`}>
        <h1>
          <span>Votre date <span className={s.nowrap}>est-elle</span> </span>
          <span><em className="souligne">encore libre&nbsp;?</em></span>
        </h1>
        <p className="entre">Dites-nous la date et la ville. Nous vous répondons avec un devis.</p>
      </header>

      <div className={`wrap ${s.layout}`}>
        <div className={`entre ${s.wa}`}>
          <a className="btn line" href={SITE.social.whatsapp} target="_blank" rel="noopener noreferrer">Écrire sur WhatsApp</a>
        </div>

        <div className={s.main}>
          <ContactForm />
        </div>

        <aside className={`entre ${s.aside}`} aria-label="Coordonnées">
          <ul>
            <li><Phone className="icon" aria-hidden="true" /><a className="lien" href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phone}</a></li>
            <li><Mail className="icon" aria-hidden="true" /><a className="lien" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><MapPin className="icon" aria-hidden="true" /><span>{SITE.address}</span></li>
          </ul>
          <p>Du lundi au samedi, de 9&nbsp;h à 19&nbsp;h.</p>
          <h2>Et ensuite</h2>
          <p>Nous nous parlons lors d’un appel gratuit.</p>
          <p>Vous recevez un devis personnalisé.</p>
          <p>La date est confirmée à la signature du contrat, avec un acompte de 30&nbsp;%.</p>
        </aside>
      </div>
    </div>
  );
}
