"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import type { Dict } from "@/i18n";
import { SITE } from "@/lib/constants";
import s from "./contact.module.css";

const EMPTY = { name: "", email: "", phone: "", city: "", service: "", date: "", message: "" };
type Field = keyof typeof EMPTY;
type FormText = Dict["contact"]["form"];

// Local calendar day, as <input type="date"> writes it (toISOString would give the UTC day).
const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

function whatsappUrl(v: typeof EMPTY, { hello, labels }: FormText, dates: string): string {
  const date = v.date && new Date(`${v.date}T12:00`).toLocaleDateString(dates, { day: "numeric", month: "long", year: "numeric" });
  const lines = [
    [labels.name, v.name],
    [labels.email, v.email],
    [labels.phone, v.phone],
    [labels.city, v.city],
    [labels.service, v.service],
    [labels.date, date],
  ]
    .filter(([, value]) => value.trim())
    .map(([label, value]) => `${label} : ${value.trim()}`);
  const text = `${hello}\n\n${lines.join("\n")}\n\n${labels.message} :\n${v.message.trim()}`;
  return `${SITE.social.whatsapp}?text=${encodeURIComponent(text)}`;
}

export default function ContactForm({ t, dates }: { t: FormText; dates: string }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [url, setUrl] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const returning = useRef(false);
  // The fields come in one by one on arrival only, not when coming back to correct the message.
  const [arriving, setArriving] = useState(true);

  useEffect(() => {
    if (url) done.current?.focus();
    else {
      // Set after mount so a prerendered page never carries a stale date.
      (form.current!.elements.namedItem("date") as HTMLInputElement).min = today();
      if (returning.current) (form.current!.elements.namedItem("name") as HTMLElement).focus();
      returning.current = false;
    }
  }, [url]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const date = form.current!.elements.namedItem("date") as HTMLInputElement;
    const next: typeof errors = {};
    if (!values.name.trim()) next.name = t.errors.name;
    if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      next.email = t.errors.email;
    if (date.validity.badInput) next.date = t.errors.dateIncomplete;
    else if (values.date && values.date < today()) next.date = t.errors.datePast;
    if (!values.message.trim()) next.message = t.errors.message;
    setErrors(next);

    const firstBad = (Object.keys(EMPTY) as Field[]).find((k) => next[k]);
    if (firstBad) return (form.current!.elements.namedItem(firstBad) as HTMLElement).focus();

    const link = whatsappUrl(values, t, dates);
    window.open(link, "_blank", "noopener,noreferrer");
    setUrl(link);
  }

  const props = (name: Field) => ({
    id: name,
    name,
    value: values[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      setErrors((x) => ({ ...x, [name]: undefined }));
    },
  });

  const error = (name: Field) =>
    errors[name] && <p className={s.error} id={`${name}-error`}>{errors[name]}</p>;

  if (url)
    return (
      <div className={s.done} ref={done} tabIndex={-1} aria-labelledby="done-title" role="group">
        <h2 id="done-title">{t.doneTitle}</h2>
        <p>{t.doneText}</p>
        <p>
          <a className="lien" href={url} target="_blank" rel="noopener noreferrer">{t.reopen}</a>
        </p>
        <button type="button" className="btn line" onClick={() => { returning.current = true; setArriving(false); setUrl(""); }}>{t.back}</button>
      </div>
    );

  return (
    <form ref={form} className={arriving ? `${s.form} ${s.cascade}` : s.form} onSubmit={submit} noValidate>
      <div>
        <label htmlFor="name">{t.name}</label>
        <input {...props("name")} type="text" autoComplete="name" required />
        {error("name")}
      </div>
      <div>
        <label htmlFor="email">{t.email}</label>
        <input {...props("email")} type="email" autoComplete="email" />
        {error("email")}
      </div>
      <div>
        <label htmlFor="phone">{t.phone}</label>
        <input {...props("phone")} type="tel" autoComplete="tel" />
      </div>
      <div>
        <label htmlFor="city">{t.city}</label>
        <input {...props("city")} type="text" autoComplete="address-level2" />
      </div>
      <div className={s.select}>
        <label htmlFor="service">{t.service}</label>
        <select {...props("service")}>
          <option value="">{t.choose}</option>
          {t.options.map((o) => <option key={o}>{o}</option>)}
        </select>
        <ChevronDown className="icon" aria-hidden="true" />
      </div>
      <div>
        <label htmlFor="date">{t.date}</label>
        <input {...props("date")} type="date" />
        {error("date")}
      </div>
      <div className={s.full}>
        <label htmlFor="message">{t.message}</label>
        <textarea {...props("message")} rows={6} required />
        {error("message")}
      </div>
      <div className={s.full}>
        <button type="submit" className="btn">{t.send}</button>
      </div>
    </form>
  );
}
