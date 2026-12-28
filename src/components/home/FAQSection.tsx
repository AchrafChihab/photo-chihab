import { Plus } from "lucide-react";
import { FAQ } from "@/lib/constants";

export default function FAQSection() {
  return (
    <section className="faq" aria-labelledby="h-faq">
      <div className="wrap">
        <h2 id="h-faq">Avant de nous écrire</h2>
        <div className="l">
          {FAQ.map((item, i) => (
            <details key={item.question} open={i === 0}>
              <summary>{item.question}<Plus className="icon" /></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
