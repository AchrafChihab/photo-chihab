import Link from "next/link";
import CTASection from "@/components/home/CTASection";
import FAQSection from "@/components/home/FAQSection";
import { PRICING_PACKAGES } from "@/lib/constants";
import { generateMeta } from "@/lib/metadata";
import o from "../opening.module.css";
import s from "./pricing.module.css";

export const metadata = generateMeta({
  title: "Formules de photographie de mariage à Casablanca, sur devis",
  description:
    "Nos formules de photographie à Casablanca : mariage, portrait, commercial et événements. Chaque projet reçoit un devis personnalisé gratuit.",
  path: "/pricing",
});

const [essentiel, premium, surMesure] = PRICING_PACKAGES;

type Package = (typeof PRICING_PACKAGES)[number];

const Features = ({ p, two }: { p: Package; two?: boolean }) => (
  <ul className={two ? `${o.lines} ${o.two}` : o.lines} data-r="">
    {p.features.map((f) => (
      <li key={f}>{f}</li>
    ))}
  </ul>
);

export default function PricingPage() {
  return (
    <div className={o.page}>
      <header className={`wrap ${o.head}`}>
        <h1>
          <span>À chaque projet, </span>
          <span><em>son propre devis</em></span>
        </h1>
        <p className="entre">Trois formules comme point de départ. Le prix dépend de votre date, du lieu et de vos envies.</p>
      </header>

      <section id={premium.id} aria-labelledby="h-premium">
        <div className={`deroule ${s.band}`}>
          <div className={`wrap ${o.grid}`}>
            <div className={s.lead}>
              <h2 id="h-premium">{premium.name}</h2>
              <p>{premium.description}.</p>
            </div>
            <div className={s.detail}>
              <Features p={premium} two />
              <Link className="btn" href="/contact">Demander un devis</Link>
            </div>
          </div>
        </div>
      </section>

      <div className={`wrap ${o.grid} ${s.others}`}>
        {[essentiel, surMesure].map((p, i) => (
          <section key={p.id} id={p.id} className={i ? s.large : s.narrow} aria-labelledby={`h-${p.id}`}>
            <div className={s.rule} data-r="">
              <h2 id={`h-${p.id}`} className="net" data-r="">{p.name}</h2>
              <p>{p.description.replace("'", "’")}.</p>
              <Features p={p} two={i === 1} />
              <Link className="btn line" href="/contact">Demander un devis</Link>
            </div>
          </section>
        ))}
      </div>

      <p className={`wrap ${s.terms}`}>
        La date est confirmée à la signature du contrat, avec un acompte de 30&nbsp;%. Des frais de déplacement peuvent s’appliquer hors de Casablanca, selon la distance.
      </p>

      <FAQSection />
      <CTASection />
    </div>
  );
}
