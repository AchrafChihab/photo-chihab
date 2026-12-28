import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import HeroWalk from "@/components/home/HeroWalk";
import Camera from "@/components/ui/Camera";
import FAQSection from "@/components/home/FAQSection";
import CTASection from "@/components/home/CTASection";
import { generateMeta } from "@/lib/metadata";
import { PRICING_PACKAGES, TESTIMONIALS } from "@/lib/constants";

export const metadata: Metadata = generateMeta({
  title: "Photographe à Casablanca depuis plus de 30 ans, mariages et événements",
  description:
    "Studio de photographie à Casablanca, plus de 30 ans d’expérience. Mariages, baptêmes, séminaires, événements, portraits et photographie commerciale partout au Maroc.",
  path: "/",
});

const SERVICES = [
  { slug: "portrait-famille", title: "Portrait et famille", text: "En studio, en extérieur ou à la plage. Nous vous conseillons aussi sur les tenues.", link: "Les séances portrait", src: "/images/services/service-portrait.jpg", w: 800, h: 1000, alt: "Portrait en studio d’une jeune femme aux cheveux relevés, sur fond rose" },
  { slug: "commercial-produit", title: "Commercial et produit", text: "Produits, mode, équipes et immobilier, pour les entreprises du Maroc.", link: "La photo d’entreprise", src: "/images/portfolio/gallery-05.jpg", w: 800, h: 1198, alt: "Pinceaux, poudres et rouges à lèvres alignés sur un fond noir" },
  { slug: "evenements", title: "Événements", text: "Séminaires, conférences, baptêmes, anniversaires et galas, avec une livraison express sous 48 h.", link: "Les reportages d’événement", src: "/images/hero/hero-event.jpg", w: 1920, h: 1280, alt: "Le public d’une conférence, assis dans une salle sombre sous un plafond de points lumineux" },
];

const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default function HomePage() {
  const [first, ...others] = TESTIMONIALS;
  return (
    <>
      <HeroWalk />

      <section className="studio wrap" aria-labelledby="h-studio">
        <div className="duo">
          <div className="ph haut nb g" data-r="">
            <Image src="/images/portfolio/gallery-01.jpg" width={800} height={533} sizes="(max-width: 767px) 125vw, 70vw" style={{ objectPosition: "42% 50%" }} alt="Les mains des mariés et leurs alliances, en noir et blanc" />
          </div>
          <div className="ph haut p" data-r="" style={delay(0.18)}>
            <Image src="/images/portfolio/gallery-09.jpg" width={800} height={534} sizes="(max-width: 767px) 70vw, 40vw" style={{ objectPosition: "30% 50%" }} alt="Arche fleurie drapée de voile" />
          </div>
        </div>
        <div className="txt leve" data-r="">
          <h2 id="h-studio">Trente ans de photographie, <em>et toujours la <span className="souligne" data-r="">même émotion</span></em></h2>
          <p>Mariages, baptêmes, séminaires, soirées : nous savons où nous placer pour ne rien manquer, et comment nous faire oublier. Vous vivez le moment, nous gardons les regards et les rires.</p>
          <Link className="lien" href="/about">Faire connaissance avec le studio</Link>
        </div>
      </section>

      <div className="objectif">
        <section className="mariage nuit" aria-labelledby="h-mar">
          <div className="fond">
            <Image src="/images/hero/hero-main.jpg" width={1920} height={1280} sizes="100vw" data-par="13.8" alt="Une mariée tient un bouquet de fleurs blanches et abricot contre le costume sombre du marié, dans la dernière lumière" />
          </div>
          <div className="wrap">
            <h2 id="h-mar">Toute la journée, <em>sans vous la voler</em></h2>
            <p>Des préparatifs à la fête, notre équipe suit votre mariage. La séance engagement est offerte, les images sont retouchées, puis livrées dans une galerie privée.</p>
            <Link className="btn" href="/services#mariage">La formule mariage</Link>
          </div>
          <Camera cover />
        </section>
      </div>

      <section className="wrap" aria-label="Autres services">
        <ul className="autres">
          {SERVICES.map((s, i) => (
            <li key={s.slug}>
              <div>
                <div className="ph" data-r="" style={delay(i * 0.12)}>
                  <Image src={s.src} width={s.w} height={s.h} alt={s.alt} sizes="(max-width: 767px) 100vw, 45vw" />
                </div>
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <Link className="lien" href={`/services#${s.slug}`}>{s.link}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mur" aria-labelledby="h-mur">
        <div className="g">
          <figure className="a">
            <div className="ph gauche" data-r="">
              <Image data-par="10.7" src="/images/hero/hero-portrait.jpg" width={1920} height={1282} sizes="(max-width: 767px) 100vw, 66vw" alt="Les mariés lâchent une grappe de ballons blancs au bord d’une piscine, devant leurs invités aux ballons rouges" />
            </div>
            <figcaption>Le lâcher de ballons, au bord de la piscine.</figcaption>
          </figure>
          <figure className="b">
            <div className="ph haut" data-r="">
              <Image src="/images/portfolio/gallery-04.jpg" width={800} height={1200} sizes="(max-width: 767px) 82vw, 33vw" alt="Table de réception avec roses, bougies allumées et tasse en porcelaine" />
            </div>
            <figcaption>La table, juste avant l’arrivée des invités.</figcaption>
          </figure>
          <div className="t">
            <h2 id="h-mur">Les grands moments, <em>et ceux <span className="souligne" data-r="">d’à côté</span></em></h2>
            <Link className="btn line" href="/portfolio">Voir le portfolio</Link>
          </div>
          <figure className="e">
            <div className="ph droite" data-r="">
              <Image src="/images/portfolio/gallery-07.jpg" width={800} height={1035} sizes="(max-width: 767px) 100vw, 33vw" alt="Escarpins de mariée brodés de strass devant une chapelle" />
            </div>
            <figcaption>Les escarpins, devant la chapelle.</figcaption>
          </figure>
        </div>
      </section>

      <section className="avis wrap" aria-labelledby="h-avis">
        <h2 id="h-avis" className="sr-only">Avis de clients</h2>
        <blockquote className="un leve" data-r="">
          «&nbsp;{first.text}&nbsp;»<cite>{first.name}<span>{first.service}</span></cite>
        </blockquote>
        <div className="reste">
          {others.map((t, i) => (
            <blockquote key={t.name} className="leve" data-r="" style={delay(i * 0.1)}>
              «&nbsp;{t.text}&nbsp;»<cite>{t.name}<span>{t.service}</span></cite>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="tarifs wrap" aria-labelledby="h-tar">
        <h2 id="h-tar">À chaque projet, <em>son propre devis</em></h2>
        <ul>
          {PRICING_PACKAGES.map((p, i) => (
            <li key={p.id} data-r="" style={delay(i * 0.14)}>
              <Link href={`/pricing#${p.id}`}>
                <h3>{p.name}</h3>
                <p>{p.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="lien" href="/pricing">Comparer les formules en détail</Link>
      </section>

      <FAQSection />
      <CTASection />
    </>
  );
}
