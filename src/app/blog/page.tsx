import type { CSSProperties } from "react";
import Image from "next/image";
import CTASection from "@/components/home/CTASection";
import { generateMeta } from "@/lib/metadata";
import s from "./blog.module.css";

export const metadata = generateMeta({
  title: "Conseils de photographes",
  description:
    "Mariage, portrait de famille, photo d’entreprise : les conseils d’un studio de Casablanca. Articles bientôt en ligne.",
  path: "/blog",
});

// The articles are not written yet: nothing links to them until they exist.
const POSTS = [
  {
    title: "Comment choisir son photographe de mariage au Maroc\u00a0?",
    excerpt: "Les critères essentiels pour choisir le bon photographe pour votre grand jour\u00a0: style, portfolio, budget et affinité.",
    src: "/images/portfolio/gallery-01.jpg", w: 800, h: 533,
    alt: "Les mains des mariés, avec leurs alliances, posées sur un bouquet de roses pêche",
  },
  {
    title: "Les 10 meilleurs spots photos à Casablanca",
    excerpt: "De la mosquée Hassan II à la Corniche, les lieux incontournables pour vos séances photo à Casablanca.",
    src: "/images/portfolio/gallery-03.jpg", w: 1200, h: 831,
    alt: "Des enfants sautent pour attraper un ballon dans une allée d’arbres noyée de brume",
  },
  {
    title: "Comment préparer votre séance portrait en famille\u00a0?",
    excerpt: "Tenues, lieu, heure idéale\u00a0: tout ce qu’il faut savoir pour réussir votre séance photo en famille.",
    src: "/images/services/service-portrait.jpg", w: 800, h: 1000,
    alt: "Portrait en studio d’une jeune femme aux cheveux relevés, sur fond rose",
  },
  {
    title: "Pourquoi la photographie commerciale compte pour votre entreprise",
    excerpt: "Des visuels professionnels renforcent la crédibilité et les ventes. Voici pourquoi investir dans la photo d’entreprise.",
    src: "/images/portfolio/gallery-05.jpg", w: 800, h: 1198,
    alt: "Pinceaux, poudres et rouges à lèvres alignés sur un fond noir",
  },
];

export default function BlogPage() {
  const [first, ...others] = POSTS;
  return (
    <>
      <div className={s.page}>
        <header className={`wrap ${s.opening}`}>
          <h1>
            <span>Conseils de </span>
            <span><em className="souligne">photographes</em></span>
          </h1>
          <p className="entre">Mariage, famille, entreprise : ce qu’il est utile de savoir avant une séance.</p>
        </header>

        <div className="wrap">
          <article className={s.first}>
            <div>
              <div className="ph deroule derive">
                <Image src={first.src} width={first.w} height={first.h} alt={first.alt} sizes="(max-width: 767px) 100vw, 58vw" fetchPriority="high" loading="eager" />
              </div>
            </div>
            <div>
              <h2 className="entre">{first.title}</h2>
              <p>{first.excerpt}</p>
              <p className={s.soon}>Bientôt en ligne</p>
            </div>
          </article>

          <ul className={s.rows}>
            {others.map((p, i) => (
              <li key={p.src} data-r="" style={{ "--d": `${i * 0.14}s` } as CSSProperties}>
                <h3>{p.title}</h3>
                <div>
                  <p>{p.excerpt}</p>
                  <p className={s.soon}>Bientôt en ligne</p>
                </div>
                <Image className={s.thumb} src={p.src} width={p.w} height={p.h} alt={p.alt} sizes="(max-width: 767px) 40vw, 17vw" />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <CTASection />
    </>
  );
}
