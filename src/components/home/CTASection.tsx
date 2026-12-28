import Link from "next/link";
import { SITE } from "@/lib/constants";

export default function CTASection() {
  return (
    <div className="douce">
      <section className="fin wrap" aria-labelledby="h-fin">
        <div>
          <h2 id="h-fin" className="ph haut" data-r="">
            Votre date <em><span className="whitespace-nowrap">est-elle</span> encore libre&nbsp;?</em>
          </h2>
        </div>
        <p className="leve" data-r="">Pour un mariage, mieux vaut réserver 6 à 12 mois à l’avance. <span className="whitespace-nowrap">Donnez-nous</span> la date et la ville, nous vous répondons avec un devis.</p>
        <div className="acts leve" data-r="">
          <Link className="btn" href="/contact">Réserver une date</Link>
          <a className="btn line" href={SITE.social.whatsapp} target="_blank" rel="noopener noreferrer">Écrire sur WhatsApp</a>
        </div>
      </section>
    </div>
  );
}
