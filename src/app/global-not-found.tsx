import type { Metadata } from "next";
import Link from "next/link";
import Shell from "@/components/layout/Shell";
import o from "@/views/opening.module.css";

export const metadata: Metadata = { title: "Page introuvable | Photo Chihab", robots: { index: false } };

export default function NotFound() {
  return (
    <Shell lang="fr" lost>
      <div className={o.page}>
        <header className={`wrap ${o.head}`}>
          <h1>
            <span>Cette page </span>
            <span><em>n’existe pas</em></span>
          </h1>
          <p>Elle a peut-être changé d’adresse.</p>
          <p><Link className="btn" href="/">Revenir à l’accueil</Link></p>
          <p lang="ar" dir="rtl">هذه الصفحة غير موجودة. <Link className="lien" href="/ar">العودة إلى الرئيسية</Link></p>
          <p lang="en">This page does not exist. <Link className="lien" href="/en">Back to the home page</Link></p>
        </header>
      </div>
    </Shell>
  );
}
