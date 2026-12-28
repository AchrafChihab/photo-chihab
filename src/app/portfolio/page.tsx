import CTASection from "@/components/home/CTASection";
import { generateMeta } from "@/lib/metadata";
import Gallery from "./Gallery";
import s from "./portfolio.module.css";

export const metadata = generateMeta({
  title: "Portfolio : mariages, portraits et événements",
  description:
    "Photos de mariage, portraits, produits et événements par un studio de Casablanca qui a plus de 30 ans d’expérience.",
  path: "/portfolio",
});

export default function PortfolioPage() {
  return (
    <>
      <div className={s.page}>
        <header className={`wrap ${s.opening}`}>
          <h1>
            <span>Ce que nous </span>
            <span><em>avons vu</em></span>
          </h1>
          <p className="entre">Mariages, portraits, produits et événements, avec plus de trente ans d’expérience derrière l’appareil.</p>
        </header>
        <Gallery />
      </div>
      <CTASection />
    </>
  );
}
