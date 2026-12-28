import type { CSSProperties } from "react";
import Image from "next/image";
import CTASection from "@/components/home/CTASection";
import Words from "@/components/ui/Words";
import { generateMeta } from "@/lib/metadata";
import o from "../opening.module.css";
import s from "./about.module.css";

export const metadata = generateMeta({
  title: "À propos : photographe professionnel à Casablanca",
  description:
    "Découvrez l’équipe de Photo Chihab, photographes à Casablanca avec plus de 30 ans d’expérience en mariages, baptêmes, séminaires, événements, portraits et photographie commerciale au Maroc.",
  path: "/about",
});

const VALUES = [
  ["Passion du détail", "Chaque cadrage, chaque lumière, chaque instant est soigneusement choisi pour créer des images durables."],
  ["Relation humaine", "Nous mettons à l’aise chaque client pour des photos authentiques et naturelles, jamais forcées."],
  ["Excellence technique", "Équipement professionnel haut de gamme et maîtrise technique pour des résultats impeccables."],
  ["Maroc profond", "Connaissance parfaite des lieux et de la culture marocaine pour des décors authentiques et magnifiques."],
];

export default function AboutPage() {
  return (
    <div className={o.page}>
      <header className={`wrap ${o.head}`}>
        <h1>
          <span>Plus de trente ans </span>
          <span><em>derrière l’appareil</em></span>
        </h1>
        <p className="entre">Un studio de Casablanca pour les mariages, les portraits, les événements et les entreprises.</p>
      </header>

      <div className={`wrap ${o.grid} ${s.intro}`}>
        <div className={s.statement}>
          <p className="d mots"><Words text="Nous n’imposons pas la pose. Nous observons, nous anticipons," /><em><Words text="et les photos vous ressemblent." from={9} /></em></p>
        </div>
        <div className={`nb deroule ${s.gear}`}>
          <Image src="/images/team/studio-behind-scenes.jpg" width={1200} height={1500} sizes="(max-width: 767px) 100vw, 40vw" fetchPriority="high" loading="eager" alt="Un boîtier Sony monté d’un objectif Canon et deux autres objectifs, posés sur une table sombre" />
        </div>
      </div>

      <section className={s.band} aria-labelledby="h-mariages">
        <div className="wrap">
          <h2 id="h-mariages" className={s.light}><Words text="Mariages, baptêmes, séminaires et événements, partout au Maroc." /></h2>
        </div>
      </section>

      <section className={`wrap ${s.values}`} aria-labelledby="h-valeurs">
        <h2 id="h-valeurs" className="net" data-r="">Ce qui nous distingue</h2>
        <ul className={o.two}>
          {VALUES.map(([title, text], i) => (
            <li key={title} className="leve" data-r="" style={{ "--d": `${(i % 2) * 0.12}s` } as CSSProperties}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={`wrap ${o.grid} ${s.country}`} aria-labelledby="h-maroc">
        <div className={s.camera}><div className="nb net derive" data-r="">
          <Image src="/images/team/photographer-main.jpg" width={800} height={533} sizes="(max-width: 767px) 100vw, 45vw" alt="Une main lève un appareil photo Canon vers le ciel, le soleil perçant sous l’objectif" />
        </div></div>
        <div className={s.where}>
          <h2 id="h-maroc" className="net" data-r="">De Tanger à Agadir, de Marrakech à Fès</h2>
          <p>Basés à Casablanca, nous couvrons tout le Maroc avec la même rigueur et la même passion.</p>
        </div>
      </section>

      <CTASection />
    </div>
  );
}
