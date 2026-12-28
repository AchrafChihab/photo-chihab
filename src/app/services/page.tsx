import Image from "next/image";
import Link from "next/link";
import CTASection from "@/components/home/CTASection";
import { SERVICES } from "@/lib/constants";
import { generateMeta } from "@/lib/metadata";
import o from "../opening.module.css";
import s from "./services.module.css";

export const metadata = generateMeta({
  title: "Nos services : mariage, portrait, commercial, événements",
  description:
    "Découvrez tous nos services photographiques à Casablanca : mariage, portrait famille, photographie commerciale et événementielle au Maroc.",
  path: "/services",
});

const [mariage, portrait, commercial, evenements] = SERVICES;

function Features({ items, two }: { items: readonly string[]; two?: boolean }) {
  return (
    <ul className={two ? `${o.lines} ${o.two}` : o.lines} data-r="">
      {items.map((f) => (
        <li key={f}>{f}</li>
      ))}
    </ul>
  );
}

const Book = () => (
  <Link className="btn" href="/contact">Réserver une date</Link>
);

export default function ServicesPage() {
  return (
    <div className={o.page}>
      <header className={`wrap ${o.head}`}>
        <h1>
          <span>Quatre métiers, </span>
          <span><em>un même regard</em></span>
        </h1>
        <p className="entre">Mariage, portrait, commercial, événements&nbsp;: plus de trente ans d’expérience dans chaque image.</p>
        <nav className="entre" aria-label="Les quatre services">
          <ul className={s.jump}>
            {SERVICES.map((x) => (
              <li key={x.slug}>
                <a className="lien" href={`#${x.slug}`}>{x.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <section id={mariage.slug} aria-labelledby="h-mariage">
        <div className="mariage nuit">
          <div className={`fond ${s.settle}`}>
            <Image src="/images/hero/hero-main.jpg" width={1920} height={1280} sizes="100vw" fetchPriority="high" loading="eager" data-par="13.8" alt="Une mariée tient un bouquet de fleurs blanches et abricot contre le costume sombre du marié, dans la dernière lumière" />
          </div>
          <div className="wrap">
            <h2 id="h-mariage">{mariage.title}</h2>
            <p>{mariage.description}</p>
          </div>
        </div>
        <div className={`wrap ${s.after}`}>
          <Features items={mariage.features} two />
          <Book />
        </div>
      </section>

      <section id={portrait.slug} className={`wrap ${o.grid} ${s.block}`} aria-labelledby="h-portrait">
        <div className={s.portraitPhoto}>
          <div className="ph gauche derive" data-r="">
            <Image src="/images/services/service-portrait.jpg" width={800} height={1000} sizes="(max-width: 767px) 100vw, 40vw" alt="Portrait en studio d’une jeune femme aux cheveux relevés, sur fond rose" />
          </div>
        </div>
        <div className={s.portraitText}>
          <h2 id="h-portrait" className="net" data-r="">{portrait.title}</h2>
          <p>{portrait.description}</p>
          <Features items={portrait.features} />
          <Book />
        </div>
      </section>

      <section id={commercial.slug} className={`wrap ${o.grid} ${s.block}`} aria-labelledby="h-commercial">
        <div className={s.commercialText}>
          <h2 id="h-commercial" className="net" data-r="">{commercial.title}</h2>
          <p>{commercial.description}</p>
          <Features items={commercial.features} />
          <Book />
        </div>
        <div className={s.commercialPhoto}>
          <div className="ph droite derive" data-r="">
            <Image src="/images/portfolio/gallery-05.jpg" width={800} height={1198} sizes="(max-width: 767px) 100vw, 33vw" alt="Pinceaux, poudres, rouges à lèvres et bagues disposés sur un fond noir" />
          </div>
        </div>
        <div className={s.small}>
          <div className="ph droite derive" data-r="">
            <Image src="/images/services/service-commercial.jpg" width={800} height={600} sizes="(max-width: 767px) 80vw, 25vw" alt="Bureaux ouverts sous un plafond en bois, avec des personnes à leurs postes et un canapé en cuir" />
          </div>
        </div>
      </section>

      <section id={evenements.slug} className={`wrap ${s.block}`} aria-labelledby="h-evenements">
        <div>
          <div className={s.grow}>
            <Image className={s.wide} src="/images/hero/hero-event.jpg" width={1920} height={1280} sizes="100vw" alt="Le public d’une conférence, assis dans une salle sombre sous un plafond de points lumineux" />
          </div>
        </div>
        <div className={`${o.grid} ${s.under}`}>
          <div className={s.eventText}>
            <h2 id="h-evenements" className="net" data-r="">{evenements.title}</h2>
            <p>{evenements.description}</p>
          </div>
          <div className={s.eventList}>
            <Features items={evenements.features} two />
            <Book />
          </div>
        </div>
      </section>

      <CTASection />
    </div>
  );
}
