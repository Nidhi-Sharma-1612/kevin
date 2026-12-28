import en from "@/lib/owner-content/en.json";
import es from "@/lib/owner-content/es.json";
import fr from "@/lib/owner-content/fr.json";
import type { OwnerLang } from "@/lib/owner-pages";

// Page copy, extracted from the client's three HTML files so every text,
// image description and **bold** passage matches what they wrote. All
// three files share one shape.
type Extracted = typeof en;

// Texts the client's pack doesn't provide, written by us. Awaiting the
// client's approval: the meta descriptions (missing from their files) and
// the form messages (their thank-you text described the old placeholder
// that opened the visitor's email app).
type Added = {
  description: string;
  thanks: { title: string; text: string };
  sending: string;
  error: string;
};

const ADDED: Record<OwnerLang, Added> = {
  fr: {
    description:
      "Gestion de location saisonnière à Torremolinos : réservations, voyageurs, check-in et ménage assurés par une équipe locale. 20 % + IVA, sans frais d'entrée. Estimation gratuite.",
    thanks: {
      title: "Merci, votre demande a bien été envoyée !",
      text: "Nous l'avons bien reçue et nous vous répondons dans la journée, en semaine. Un e-mail de confirmation vous a été envoyé.",
    },
    sending: "Envoi en cours…",
    error: "L'envoi a échoué. Réessayez, ou écrivez-nous à contact@lcdsol.com.",
  },
  es: {
    description:
      "Gestión de alquiler vacacional en Torremolinos: reservas, huéspedes, check-in y limpieza a cargo de un equipo local. 20 % + IVA, sin gastos de alta. Estimación gratuita.",
    thanks: {
      title: "¡Gracias, su solicitud se ha enviado!",
      text: "La hemos recibido y le responderemos en el día, entre semana. Le hemos enviado un correo de confirmación.",
    },
    sending: "Enviando…",
    error: "No se ha podido enviar. Inténtelo de nuevo o escríbanos a contact@lcdsol.com.",
  },
  en: {
    description:
      "Holiday rental management in Torremolinos: bookings, guests, check-in and cleaning handled by a local team. 20% + VAT, no setup fee. Free income estimate.",
    thanks: {
      title: "Thank you, your request has been sent!",
      text: "We've received it and will reply the same day, on weekdays. A confirmation has been sent to your email address.",
    },
    sending: "Sending…",
    error: "Sending failed. Please try again, or email us at contact@lcdsol.com.",
  },
};

export type OwnerContent = Extracted & Added;

const EXTRACTED: Record<OwnerLang, Extracted> = { fr, es, en };

export function ownerContent(lang: OwnerLang): OwnerContent {
  return { ...EXTRACTED[lang], ...ADDED[lang] };
}
