"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Dict } from "@/i18n";
import { SITE } from "@/lib/constants";
import s from "./pricing.module.css";

type BuilderText = Dict["pricing"]["builder"];

const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export default function QuoteBuilder({ t, dates }: { t: BuilderText; dates: string }) {
  const [event, setEvent] = useState(t.events[0]);
  const [options, setOptions] = useState<string[]>([]);
  const [city, setCity] = useState(t.cities[0]);
  const [date, setDate] = useState("");
  const dateInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Set after mount so a prerendered page never carries a stale minimum date.
    if (dateInput.current) dateInput.current.min = today();
  }, []);

  const toggle = (item: string) =>
    setOptions((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  const formattedDate =
    date &&
    new Date(`${date}T12:00`).toLocaleDateString(dates, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const summaryLines = [
    `${t.fields.event} : ${event}`,
    `${t.fields.city} : ${city}`,
    ...(formattedDate ? [`${t.fields.date} : ${formattedDate}`] : []),
    ...(options.length ? [`${t.fields.options} : ${options.join(", ")}`] : []),
  ];

  const message = `${t.hello}\n\n${summaryLines.join("\n")}\n\n${t.closing}`;
  const url = `${SITE.social.whatsapp}?text=${encodeURIComponent(message)}`;

  return (
    <section id="devis" className={`wrap ${s.builder}`} aria-labelledby="h-devis">
      <div className={s.builderHead}>
        <h2 id="h-devis" className="net" data-r="">{t.title}</h2>
        <p>{t.intro}</p>
      </div>

      <div className={s.builderGrid}>
        <div className={s.builderControls}>
          <fieldset className={s.group}>
            <legend>{t.eventLabel}</legend>
            <div className={s.pills}>
              {t.events.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={event === item}
                  onClick={() => setEvent(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className={s.group}>
            <legend>{t.optionsLabel}</legend>
            <div className={s.pills}>
              {t.options.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={options.includes(item)}
                  onClick={() => toggle(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </fieldset>

          <div className={s.builderRow}>
            <div className={s.field}>
              <label htmlFor="builder-city">{t.cityLabel}</label>
              <div className={s.select}>
                <select id="builder-city" value={city} onChange={(e) => setCity(e.target.value)}>
                  {t.cities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown className="icon" aria-hidden="true" />
              </div>
            </div>

            <div className={s.field}>
              <label htmlFor="builder-date">{t.dateLabel}</label>
              <input
                ref={dateInput}
                id="builder-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className={s.preview}>
          <p className={s.previewLabel}>{t.previewLabel}</p>
          <p className={s.previewText} aria-live="polite">{message}</p>
          <a className="btn" href={url} target="_blank" rel="noopener noreferrer">{t.send}</a>
        </div>
      </div>
    </section>
  );
}
