import Link from "next/link";
import o from "./opening.module.css";

export const metadata = { title: "Page introuvable | Photo Chihab" };

export default function NotFound() {
  return (
    <div className={o.page}>
      <header className={`wrap ${o.head}`}>
        <h1>
          <span>Cette page </span>
          <span><em>n’existe pas</em></span>
        </h1>
        <p>Elle a peut-être changé d’adresse.</p>
        <p><Link className="btn" href="/">Revenir à l’accueil</Link></p>
      </header>
    </div>
  );
}
