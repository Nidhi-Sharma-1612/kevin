import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import SiteChrome from "@/components/SiteChrome";
import { getPageSections, getSiteSettings, str, strList } from "@/lib/cms";
import { SITE_URL } from "@/lib/site-url";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const FALLBACK_TITLE = "La Conciergerie Del Sol | Torremolinos Vacation Rentals";
const FALLBACK_DESCRIPTION =
  "Curated apartments in Torremolinos, Costa del Sol — sea views, private pools and a dedicated concierge team for an unforgettable Andalusian stay.";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, global] = await Promise.all([getSiteSettings(), getPageSections("global")]);
  const seo = global.seo ?? {};
  const title = str(seo, "title", FALLBACK_TITLE);
  const description = str(seo, "description", FALLBACK_DESCRIPTION);

  return {
    // Resolves relative URLs in metadata (og:image, canonical, hreflang) to
    // the live site rather than localhost.
    metadataBase: new URL(SITE_URL),
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_US",
      siteName: settings?.siteName || "La Conciergerie Del Sol",
      images: ["/icon.png"],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: ["/icon.png"],
    },
    // Once our own widget translates the page, `<html lang>` below reflects
    // that — which then looks to Chrome like a page in French/Spanish being
    // viewed by an English-browser user, and it offers its own native
    // translate prompt on top of ours. This is the documented way to tell
    // Google specifically (Chrome's prompt and Search's "Translate this
    // page") not to do that, without affecting our own explicitly-invoked
    // widget, which isn't driven by this heuristic at all.
    other: {
      google: "notranslate",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Reading the language cookie server-side means the very first HTML byte
  // is already in the right language — no client-side flip after
  // hydration. That flip previously raced with Google Translate's own DOM
  // scan (which runs as soon as its script loads) and could leave stray
  // untranslated/reverted text behind depending on timing.
  const cookieStore = await cookies();
  const googtrans = cookieStore.get("googtrans")?.value ?? "";
  const initialLanguage = googtrans.split("/").filter(Boolean)[1] ?? "en";

  const [settings, global] = await Promise.all([getSiteSettings(), getPageSections("global")]);
  const navbar = global.navbar ?? {};

  return (
    <html lang={initialLanguage}>
      <body className={`${fraunces.variable} ${inter.variable} antialiased`}>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <SiteChrome>
          <Header
            initialLanguage={initialLanguage}
            logoUrl={settings?.logoUrl ?? null}
            linkLabels={strList(navbar, "links", [], 3)}
            ctaLabel={str(navbar, "ctaLabel", "Book your stay")}
          />
        </SiteChrome>
        <main id="main-content">
          {/* Room for the fixed site header. */}
          <SiteChrome>
            <div aria-hidden className="h-18" />
          </SiteChrome>
          {children}
        </main>
        <SiteChrome>
          <Footer language={initialLanguage} />
        </SiteChrome>
        <CookieConsent />
      </body>
    </html>
  );
}
