import { NextRequest, NextResponse } from "next/server";
import { escapeHtml, MissingConfigError, senderEmail, smtpTransport } from "@/lib/mailer";

// Income-estimate requests from the owner landing pages (FR / ES / EN).
// Field names and order follow the client's handoff brief (README §5).
// Requests go to the address the brief names, not the site-wide contact
// address from the admin panel settings.
const LEADS_EMAIL = "contact@lcdsol.com";

type Lang = "fr" | "es" | "en";
const LANGS: Lang[] = ["fr", "es", "en"];

// Hidden field real visitors never see or fill in; bots that fill every
// input get a normal-looking success response and nothing is sent.
const HONEYPOT = "website";

const FIELDS = [
  { name: "nom", label: "Name", required: true, max: 120 },
  { name: "telephone", label: "Phone / WhatsApp", required: true, max: 40 },
  { name: "email", label: "Email", required: true, max: 200 },
  { name: "ville", label: "Town of the property", required: true, max: 80 },
  { name: "type", label: "Property type", required: true, max: 80 },
  { name: "licence", label: "Tourist licence (VFT)", required: false, max: 80 },
  { name: "langue", label: "Contact language", required: false, max: 40 },
  { name: "message", label: "Message", required: false, max: 5000 },
] as const;

type FieldName = (typeof FIELDS)[number]["name"];

// Visitor confirmation, in the language of the page they used. The reply
// time matches the promise on the owner pages ("same day, on weekdays").
const CONFIRMATION: Record<Lang, { subject: string; body: (name: string) => string }> = {
  fr: {
    subject: "Votre demande d'estimation – La Conciergerie Del Sol",
    body: (name) =>
      `Bonjour ${name},\n\nMerci pour votre demande d'estimation de revenus. Nous l'avons bien reçue et nous vous répondons dans la journée, en semaine.\n\nÀ bientôt,\nLa Conciergerie Del Sol\n${LEADS_EMAIL} · +34 695 044 128`,
  },
  es: {
    subject: "Su solicitud de estimación – La Conciergerie Del Sol",
    body: (name) =>
      `Hola ${name}:\n\nGracias por su solicitud de estimación de ingresos. La hemos recibido y le responderemos en el día, entre semana.\n\nUn saludo,\nLa Conciergerie Del Sol\n${LEADS_EMAIL} · +34 659 431 087`,
  },
  en: {
    subject: "Your estimate request – La Conciergerie Del Sol",
    body: (name) =>
      `Hello ${name},\n\nThank you for your income estimate request. We've received it and will reply the same day, on weekdays.\n\nBest regards,\nLa Conciergerie Del Sol\n${LEADS_EMAIL} · +34 744 649 533`,
  },
};

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (typeof body[HONEYPOT] === "string" && body[HONEYPOT].trim()) {
    return NextResponse.json({ ok: true });
  }

  const lang = LANGS.includes(body.lang as Lang) ? (body.lang as Lang) : null;
  const values = {} as Record<FieldName, string>;
  const invalid: string[] = [];

  for (const field of FIELDS) {
    const raw = body[field.name];
    const value = typeof raw === "string" ? raw.trim() : "";
    if ((field.required && !value) || value.length > field.max) invalid.push(field.name);
    values[field.name] = value;
  }
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) invalid.push("email");
  if (body.rgpd !== true) invalid.push("rgpd");
  if (!lang) invalid.push("lang");

  if (invalid.length || !lang) {
    return NextResponse.json({ error: "Invalid fields", fields: invalid }, { status: 400 });
  }

  const rows = FIELDS.filter((f) => values[f.name]).map((f) => [f.label, values[f.name]] as const);
  const page = lang.toUpperCase();

  try {
    const transport = smtpTransport();
    await transport.sendMail({
      from: senderEmail(),
      to: LEADS_EMAIL,
      // Replying goes straight to the owner who asked.
      replyTo: values.email,
      subject: `Estimate request – ${values.nom} (${page} page)`,
      text: [...rows.map(([label, value]) => `${label}: ${value}`), "", `Page: ${page}`, "Privacy consent: yes"].join("\n"),
      html: `
        <table style="font-family:sans-serif;font-size:14px;color:#23272a">
          ${[...rows, ["Page", page], ["Privacy consent", "yes"]]
            .map(
              ([label, value]) =>
                `<tr><td style="padding:4px 12px 4px 0;color:#5a6364;vertical-align:top"><strong>${escapeHtml(label)}</strong></td><td style="padding:4px 0;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
            )
            .join("")}
        </table>
      `,
    });

    // The request already reached the team, so a failed confirmation must
    // not turn into an error for the visitor.
    const confirmation = CONFIRMATION[lang];
    await transport
      .sendMail({
        from: senderEmail(),
        to: values.email,
        replyTo: LEADS_EMAIL,
        subject: confirmation.subject,
        text: confirmation.body(values.nom),
      })
      .catch((error) => console.error("Owner estimate confirmation email failed", error));

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof MissingConfigError) {
      console.error("Owner estimate form is not configured on this deployment:", error.message);
      return NextResponse.json({ error: "Sending is not available" }, { status: 503 });
    }
    console.error("Failed to send owner estimate request", error);
    return NextResponse.json({ error: "Could not send the request" }, { status: 502 });
  }
}
