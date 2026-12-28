import { Plus } from "lucide-react";
import { dict, type Lang } from "@/i18n";

export default function FAQSection({ lang }: { lang: Lang }) {
  const { faq } = dict(lang);
  return (
    <section className="faq" aria-labelledby="h-faq">
      <div className="wrap">
        <h2 id="h-faq">{faq.title}</h2>
        <div className="l">
          {faq.list.map(([question, answer], i) => (
            <details key={question} open={i === 0}>
              <summary>{question}<Plus className="icon" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
