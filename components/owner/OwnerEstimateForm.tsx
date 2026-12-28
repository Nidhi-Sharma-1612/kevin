"use client";

import { useState } from "react";
import { trackLead } from "@/lib/analytics";
import type { OwnerContent } from "@/lib/owner-content";
import type { OwnerLang } from "@/lib/owner-pages";

type FormText = Pick<OwnerContent, "form" | "thanks" | "sending" | "error">;

const inputClass =
  "w-full rounded-lg border border-owner-input bg-white px-3.5 py-3 text-base text-owner-ink";
const labelClass = "flex flex-col gap-1.5 text-sm font-bold text-owner-ink";

// Posts to /api/owner-estimate, which emails contact@lcdsol.com and sends
// the visitor a confirmation. Field names follow the client's brief.
export default function OwnerEstimateForm({
  lang,
  text,
  privacyUrl,
}: {
  lang: OwnerLang;
  text: FormText;
  privacyUrl: string | null;
}) {
  const { form } = text;
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "");
    setStatus("sending");
    try {
      const res = await fetch("/api/owner-estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          nom: field("nom"),
          telephone: field("telephone"),
          email: field("email"),
          ville: field("ville"),
          type: field("type"),
          licence: field("licence"),
          langue: field("langue"),
          message: field("message"),
          rgpd: data.get("rgpd") === "on",
          website: field("website"),
        }),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setStatus("sent");
      trackLead({ page: lang.toUpperCase() });
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col gap-3 text-owner-ink">
        <span className="font-owner-heading text-2xl font-extrabold">{text.thanks.title}</span>
        <p>{text.thanks.text}</p>
      </div>
    );
  }

  const select = (name: "ville" | "type" | "licence" | "langue", required: boolean) => (
    <label className={labelClass}>
      {form.labels[name]}
      <select name={name} required={required} defaultValue="" className={inputClass}>
        <option value="">{form.choose}</option>
        {form.options[name].map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <form id="estimate-form" onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      <div className="flex flex-col gap-1">
        <span className="font-owner-heading text-2xl font-extrabold text-owner-ink">{form.heading}</span>
        <span className="text-[15px] text-owner-muted-dark">{form.subheading}</span>
      </div>

      <label className={labelClass}>
        {form.labels.nom}
        <input name="nom" type="text" required autoComplete="name" maxLength={120} className={inputClass} />
      </label>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3.5">
        <label className={labelClass}>
          {form.labels.telephone}
          <input name="telephone" type="tel" required autoComplete="tel" maxLength={40} className={inputClass} />
        </label>
        <label className={labelClass}>
          {form.labels.email}
          <input name="email" type="email" required autoComplete="email" maxLength={200} className={inputClass} />
        </label>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3.5">
        {select("ville", true)}
        {select("type", true)}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3.5">
        {select("licence", false)}
        {select("langue", false)}
      </div>
      <label className={labelClass}>
        {form.labels.message}
        <textarea
          name="message"
          rows={3}
          maxLength={5000}
          placeholder={form.messagePlaceholder}
          className={`${inputClass} resize-y`}
        />
      </label>

      {/* Honeypot: hidden from people, filled in by spam bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="flex items-start gap-2.5 text-sm text-owner-ink">
        <input name="rgpd" type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0" />
        <span>
          {form.consent}{" "}
          {privacyUrl ? (
            <a href={privacyUrl} className="underline">
              {form.privacyLink}
            </a>
          ) : (
            form.privacyLink
          )}{" "}
          *
        </span>
      </label>

      <button
        type="submit"
        disabled={status === "sending"}
        className="cursor-pointer rounded-lg bg-owner-ink px-6 py-4 text-[17px] font-bold text-white disabled:cursor-wait disabled:opacity-70"
      >
        {status === "sending" ? text.sending : form.submit}
      </button>
      {status === "error" && (
        <p role="alert" className="text-sm font-semibold text-red-700">
          {text.error}
        </p>
      )}
      <span className="text-[13px] text-owner-muted">{form.requiredNote}</span>
    </form>
  );
}
