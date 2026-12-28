"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { SITE } from "@/lib/constants";
import s from "./contact.module.css";

const OPTIONS = ["Mariage", "Baptême", "Séminaire", "Autre événement", "Portrait et famille", "Commercial et produit", "Autre"];
const EMPTY = { name: "", email: "", phone: "", service: "", date: "", message: "" };
type Field = keyof typeof EMPTY;

// Local calendar day, as <input type="date"> writes it (toISOString would give the UTC day).
const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

function whatsappUrl(v: typeof EMPTY) {
  const date = v.date && new Date(`${v.date}T12:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const lines = [
    ["Nom", v.name],
    ["E-mail", v.email],
    ["Téléphone", v.phone],
    ["Service", v.service],
    ["Date", date],
  ]
    .filter(([, value]) => value.trim())
    .map(([label, value]) => `${label} : ${value.trim()}`);
  const text = `Bonjour ${SITE.name},\n\n${lines.join("\n")}\n\nMessage :\n${v.message.trim()}`;
  return `${SITE.social.whatsapp}?text=${encodeURIComponent(text)}`;
}

export default function ContactForm() {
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
    if (!values.name.trim()) next.name = "Indiquez votre nom.";
    if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      next.email = "Vérifiez l’adresse e-mail, par exemple nom@domaine.ma.";
    if (date.validity.badInput) next.date = "Complétez la date, ou laissez le champ vide.";
    else if (values.date && values.date < today()) next.date = "Choisissez une date à partir d’aujourd’hui.";
    if (!values.message.trim()) next.message = "Écrivez votre message.";
    setErrors(next);

    const firstBad = (Object.keys(EMPTY) as Field[]).find((k) => next[k]);
    if (firstBad) return (form.current!.elements.namedItem(firstBad) as HTMLElement).focus();

    const link = whatsappUrl(values);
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
        <h2 id="done-title">Votre message est prêt dans WhatsApp</h2>
        <p>WhatsApp s’est ouvert avec votre demande déjà écrite. Elle n’est pas encore partie&nbsp;: appuyez sur Envoyer dans WhatsApp.</p>
        <p>
          <a className="lien" href={url} target="_blank" rel="noopener noreferrer">Rien ne s’est ouvert&nbsp;? Ouvrir WhatsApp</a>
        </p>
        <button type="button" className="btn line" onClick={() => { returning.current = true; setArriving(false); setUrl(""); }}>Revenir au formulaire</button>
      </div>
    );

  return (
    <form ref={form} className={arriving ? `${s.form} ${s.cascade}` : s.form} onSubmit={submit} noValidate>
      <div>
        <label htmlFor="name">Nom complet</label>
        <input {...props("name")} type="text" autoComplete="name" required />
        {error("name")}
      </div>
      <div>
        <label htmlFor="email">E-mail (facultatif)</label>
        <input {...props("email")} type="email" autoComplete="email" />
        {error("email")}
      </div>
      <div>
        <label htmlFor="phone">Téléphone (facultatif)</label>
        <input {...props("phone")} type="tel" autoComplete="tel" />
      </div>
      <div className={s.select}>
        <label htmlFor="service">Service souhaité (facultatif)</label>
        <select {...props("service")}>
          <option value="">Choisir un service</option>
          {OPTIONS.map((o) => <option key={o}>{o}</option>)}
        </select>
        <ChevronDown className="icon" aria-hidden="true" />
      </div>
      <div className={s.full}>
        <label htmlFor="date">Date de l’événement (facultatif)</label>
        <input {...props("date")} type="date" />
        {error("date")}
      </div>
      <div className={s.full}>
        <label htmlFor="message">Message</label>
        <textarea {...props("message")} rows={6} required />
        {error("message")}
      </div>
      <div className={s.full}>
        <button type="submit" className="btn">Envoyer sur WhatsApp</button>
      </div>
    </form>
  );
}
