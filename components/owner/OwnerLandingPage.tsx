import Image from "next/image";
import type { Metadata } from "next";
import { OWNER_ICONS, OWNER_IMAGE_SIZES } from "@/lib/owner-assets";
import { ownerContent } from "@/lib/owner-content";
import {
  OWNER_LEGAL_URLS,
  OWNER_PAGES_LIVE,
  OWNER_PATHS,
  type OwnerLang,
} from "@/lib/owner-pages";
import CookieSettingsButton from "@/components/CookieSettingsButton";
import { montserrat, openSans } from "./fonts";
import OwnerEstimateForm from "./OwnerEstimateForm";
import OwnerHeroVideo from "./OwnerHeroVideo";
import RichText from "./RichText";

// Landing page for property owners, rebuilt from the client's handoff pack
// (layout, texts, images and section order as in their HTML mock-up). It's
// standalone like their design: its own header and footer, with the site's
// hidden on these routes (components/SiteChrome.tsx).

const IMG = "/owners/images/";

export function ownerMetadata(lang: OwnerLang): Metadata {
  const c = ownerContent(lang);
  return {
    title: c.meta.title,
    description: c.description,
    alternates: {
      canonical: OWNER_PATHS[lang],
      languages: { fr: OWNER_PATHS.fr, es: OWNER_PATHS.es, en: OWNER_PATHS.en },
    },
    openGraph: {
      title: c.meta.title,
      description: c.description,
      type: "website",
      locale: { fr: "fr_FR", es: "es_ES", en: "en_GB" }[lang],
      url: OWNER_PATHS[lang],
      images: [`${IMG}video-poster-${lang}.jpg`],
    },
    // Otherwise the site-wide English defaults from the root layout apply.
    twitter: {
      card: "summary_large_image",
      title: c.meta.title,
      description: c.description,
      images: [`${IMG}video-poster-${lang}.jpg`],
    },
    // Reviewable by URL, but kept out of search results until launch.
    robots: OWNER_PAGES_LIVE ? undefined : { index: false, follow: false },
  };
}

// Raw SVG markup from the client's files (same in every language).
function Icon({ svg, className = "" }: { svg: string; className?: string }) {
  return <span aria-hidden className={`inline-flex shrink-0 ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}

// next/image with the photo's real proportions, so nothing shifts on load.
function Photo({
  src,
  alt,
  sizes,
  className = "",
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const [width, height] = OWNER_IMAGE_SIZES[src] ?? [1200, 900];
  return (
    <Image
      src={IMG + src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      className={`block ${className}`}
    />
  );
}

function BandHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <div className="bg-owner-sky">
      <div className="mx-auto max-w-[1200px] px-6 py-[26px]">
        <h2 className="font-owner-heading text-[28px] font-extrabold text-owner-ink sm:text-[32px]">{title}</h2>
        <p className="mt-1 text-[17px] text-owner-ink">{intro}</p>
      </div>
    </div>
  );
}

const h3 = "font-owner-heading text-[26px] font-bold text-owner-grey";
const buttonYellow =
  "rounded-lg bg-owner-yellow font-bold text-owner-ink no-underline transition-colors hover:bg-[#f3a91d]";
// Clears the sticky header when jumping to a section (two rows below xl).
const SECTION_OFFSET = "scroll-mt-[124px] xl:scroll-mt-[80px]";

const LANGS: OwnerLang[] = ["fr", "es", "en"];
const LANGUAGE_NAMES: Record<OwnerLang, string> = { fr: "Français", es: "Español", en: "English" };

export default function OwnerLandingPage({ lang }: { lang: OwnerLang }) {
  const c = ownerContent(lang);
  const legal = OWNER_LEGAL_URLS;
  const legalLinks = [
    { label: c.footer.links[0], url: legal.legalNotice },
    { label: c.footer.links[1], url: legal.privacy },
    { label: c.footer.links[2], url: legal.cookies },
  ];
  const sectionLinks = c.nav.slice(0, -1);
  const contactLink = c.nav[c.nav.length - 1];
  const res = c.reservations;
  const pricing = c.faq.pricing;

  return (
    // The client supplied every language as written copy, so Google Translate
    // (used elsewhere on the site) must leave these pages alone.
    <div
      lang={lang}
      translate="no"
      className={`notranslate ${montserrat.variable} ${openSans.variable} bg-white font-owner-body text-base leading-[1.6] text-owner-text`}
    >
      {/* The page's own sticky header, as in the client's design (the site
          header is hidden on these pages). Below xl, the section links move
          to a second, horizontally scrollable row. */}
      <header className="sticky top-0 z-40 border-b border-[#E6E9EB] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-2 px-6 py-3 xl:gap-x-10">
          <a href="#top" className="flex items-center gap-3 no-underline">
            <Image
              src={`${IMG}logo-la-conciergerie-del-sol.png`}
              alt="La Conciergerie Del Sol"
              width={52}
              height={50}
              priority
              className="h-[50px] w-[52px] object-contain"
            />
            {/* Icon only on phones, so logo, languages and button fit one row. */}
            <span className="font-owner-heading text-lg leading-[1.1] font-extrabold text-owner-grey max-sm:hidden">
              La Conciergerie
              <br />
              <span className="text-owner-gold">Del Sol</span>
            </span>
          </a>
          <nav
            aria-label={{ fr: "Sections de la page", es: "Secciones de la página", en: "Page sections" }[lang]}
            // On xl, centred in the space between the logo and the buttons.
            className="order-last -mx-1 flex w-full items-center gap-[22px] overflow-x-auto px-1 pb-1 text-[15px] font-semibold whitespace-nowrap xl:order-none xl:mx-auto xl:w-auto xl:overflow-visible xl:pb-0"
          >
            {sectionLinks.map((link) => (
              <a key={link.href} href={link.href} className="text-owner-ink no-underline hover:text-black">
                {link.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4 xl:ml-0">
            {/* Discreet language switch: each language is its own page. */}
            <div
              aria-label={{ fr: "Langue", es: "Idioma", en: "Language" }[lang]}
              role="group"
              className="flex items-center gap-1 text-sm font-semibold"
            >
              {LANGS.map((other) => (
                <a
                  key={other}
                  href={OWNER_PATHS[other]}
                  hrefLang={other}
                  lang={other}
                  aria-current={other === lang ? "page" : undefined}
                  aria-label={LANGUAGE_NAMES[other]}
                  className={`rounded px-1.5 py-1 no-underline ${
                    other === lang ? "bg-owner-light text-owner-ink" : "text-owner-muted hover:text-owner-ink"
                  }`}
                >
                  {other.toUpperCase()}
                </a>
              ))}
            </div>
            <a href={contactLink.href} className={`${buttonYellow} shrink-0 px-5 py-[11px] text-[15px]`}>
              {contactLink.label}
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className={`bg-owner-ink ${SECTION_OFFSET}`}>
        <OwnerHeroVideo
          src={`/owners/video/owner-video-${lang}.mp4`}
          poster={`${IMG}video-poster-${lang}.jpg`}
          label={c.hero.videoLabel}
        />
        <div className="bg-owner-grey">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-[18px] px-6 pt-[30px] pb-[26px] text-center">
            <h1 className="font-owner-heading text-[28px] leading-[1.2] font-extrabold text-white sm:text-[34px]">
              {c.hero.title}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <a href="#contact" className={`${buttonYellow} px-[26px] py-[15px]`}>
                {c.hero.primaryCta}
              </a>
              <a
                href="#distingue"
                className="rounded-lg border-2 border-white px-6 py-[13px] font-bold text-white no-underline transition-colors hover:bg-white/10"
              >
                {c.hero.secondaryCta}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* What sets us apart */}
      <section id="distingue" className={`bg-owner-light ${SECTION_OFFSET}`}>
        <div className="mx-auto flex max-w-[1200px] flex-col gap-9 px-6 py-16 sm:py-20">
          <div className="flex max-w-[760px] flex-col gap-2.5">
            <span className="text-sm font-bold tracking-[0.12em] text-owner-gold-dark uppercase">{c.distingue.eyebrow}</span>
            <h2 className="font-owner-heading text-[32px] leading-[1.15] font-extrabold text-owner-grey sm:text-[38px]">
              {c.distingue.title}
            </h2>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[18px]">
            <div className="flex flex-col justify-center gap-1.5 bg-owner-grey p-7 text-white">
              <span className="font-owner-heading text-[56px] leading-none font-extrabold text-owner-yellow">
                {c.distingue.stat.value}
              </span>
              <h3 className="font-owner-heading text-xl font-bold">{c.distingue.stat.label}</h3>
              <p className="text-[15px] text-owner-mist">
                <RichText text={c.distingue.stat.text} />
              </p>
            </div>
            {c.distingue.cards.map((card, i) => (
              <div
                key={card.title}
                // First three cards have a yellow top border, the rest blue, as in the mock-up.
                className={`flex flex-col gap-2 border-t-[5px] bg-white p-[26px] ${i < 3 ? "border-owner-yellow" : "border-owner-sky"}`}
              >
                <Icon svg={OWNER_ICONS.distingue[i]} />
                <h3 className="font-owner-heading text-xl font-bold">{card.title}</h3>
                {card.paragraphs.map((p, j) => (
                  // The sixth card ("Direct relationship") opens with a bold tagline.
                  <p key={j} className={`text-[15px] ${i === 5 ? "font-bold" : ""}`}>
                    <RichText text={p} />
                  </p>
                ))}
                {card.items.length > 0 && (
                  <ul className="flex list-disc flex-col gap-1 pl-[18px] text-[15px]">
                    {card.items.map((item) => (
                      <li key={item}>
                        <RichText text={item} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full management service */}
      <section id="gestion" className={SECTION_OFFSET}>
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6 py-16 sm:py-20">
          <div className="flex flex-wrap gap-12">
            <div className="flex flex-[1_1_440px] flex-col gap-4">
              <h2 className="font-owner-heading text-[30px] leading-[1.15] font-bold text-owner-grey sm:text-[36px]">
                {c.gestion.title}
              </h2>
              <ul className="flex list-disc flex-col gap-2 pl-5 text-[17px]">
                {c.gestion.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-[1_1_440px] flex-col gap-3 bg-owner-yellow p-8">
              {c.gestion.paragraphs.map((p) => (
                <p key={p} className="text-[17px] text-owner-ink">
                  <RichText text={p} />
                </p>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-1">
            {c.gestion.pillars.map((pillar) => (
              <a
                key={pillar.href}
                href={pillar.href}
                className="flex flex-col gap-1.5 bg-owner-grey p-7 text-white no-underline transition-colors hover:bg-[#363a3d]"
              >
                <span className="font-owner-heading text-[40px] leading-none font-extrabold text-owner-yellow">{pillar.number}</span>
                <span className="font-owner-heading text-xl font-bold">{pillar.title}</span>
                <span className="text-[15px] text-owner-mist-dark">{pillar.text}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 01 · Bookings */}
      <section id="reservations" className={SECTION_OFFSET}>
        <BandHeader title={res.title} intro={res.intro} />
        <div className="mx-auto flex max-w-[1200px] flex-col gap-[72px] px-6 py-16">
          <div className="flex flex-wrap items-center gap-10">
            <div className="flex flex-[1_1_420px] flex-col gap-3">
              <h3 className={h3}>{res.photos.title}</h3>
              <p>
                <RichText text={res.photos.text} />
              </p>
            </div>
            <div className="grid flex-[1_1_480px] grid-cols-2 gap-2">
              {res.photos.images.map((photo) => (
                <Photo key={photo.src} {...photo} sizes="(min-width: 1024px) 300px, 50vw" className="aspect-[4/3] w-full object-cover" />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap-reverse items-center gap-10">
            <div className="flex-[1_1_480px]">
              <Photo {...res.listing.image} sizes="(min-width: 1024px) 600px, 100vw" className="w-full" />
            </div>
            <div className="flex flex-[1_1_420px] flex-col gap-3">
              <h3 className={h3}>{res.listing.title}</h3>
              <p>
                <RichText text={res.listing.text} />
              </p>
              <ul className="list-disc pl-5">
                {res.listing.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center gap-5 bg-owner-light px-7 py-10 text-center">
            <h3 className="font-owner-heading text-[22px] font-extrabold tracking-[0.04em] text-owner-grey uppercase sm:text-[26px]">
              {res.platforms.title}
            </h3>
            <p className="max-w-[680px]">
              <RichText text={res.platforms.text} />
            </p>
            <div className="flex flex-wrap justify-center gap-3.5">
              {res.platforms.logos.map((logo, i) => (
                <span
                  key={logo.src}
                  className="flex h-[84px] w-[200px] items-center justify-center rounded-[10px] border border-[#D5DADD] bg-white px-[22px] py-[18px]"
                >
                  {/* Official logo files, shown unmodified as the brief asks. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={IMG + logo.src}
                    alt={logo.alt}
                    loading="lazy"
                    className="block max-w-full"
                    style={{ maxHeight: [38, 30, 40, 36][i] }}
                  />
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-10">
            <div className="flex flex-[1_1_340px] flex-col gap-3 border-t-[6px] border-owner-sky pt-5">
              <h3 className={h3}>{res.channel.title}</h3>
              <p>
                <RichText text={res.channel.text} />
              </p>
            </div>
            <figure className="flex flex-[1_1_560px] flex-col gap-2">
              <Photo
                {...res.channel.image}
                sizes="(min-width: 1024px) 700px, 100vw"
                className="w-full rounded-md border border-owner-border shadow-[0_6px_20px_rgba(0,0,0,0.08)]"
              />
              <figcaption className="text-sm text-owner-muted">{res.channel.caption}</figcaption>
            </figure>
          </div>

          <div className="flex flex-wrap items-start gap-10">
            <div className="flex flex-[1_1_380px] flex-col gap-3.5 border-t-[6px] border-owner-yellow pt-5">
              <h3 className={h3}>{res.pricing.title}</h3>
              {res.pricing.paragraphs.map((p, i) => (
                <p key={p} className={i === res.pricing.paragraphs.length - 1 ? "font-bold" : ""}>
                  <RichText text={p} />
                </p>
              ))}
              <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-2">
                {res.pricing.factors.map((factor, i) => (
                  <div key={factor.title} className="flex items-start gap-3 bg-owner-cream px-4 py-3.5">
                    <Icon svg={OWNER_ICONS.factors[i]} />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[15px] font-bold">{factor.title}</span>
                      <span className="text-sm leading-[1.4] text-owner-muted-dark">{factor.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <figure className="flex flex-[1_1_560px] flex-col gap-2.5">
              <span className="font-owner-heading text-lg font-bold text-owner-grey">{res.pricing.chartTitle}</span>
              {/* The client's chart of real nightly prices (an illustration; it doesn't update). */}
              <div className="w-full" dangerouslySetInnerHTML={{ __html: res.pricing.chartSvg }} />
              <figcaption className="text-sm text-owner-muted">{res.pricing.chartCaption}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 02 · Guests */}
      <section id="voyageurs" className={SECTION_OFFSET}>
        <BandHeader title={c.voyageurs.title} intro={c.voyageurs.intro} />
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-10 px-6 py-16">
          <div className="flex-[1_1_420px]">
            <Photo {...c.voyageurs.image} sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[4/3] w-full object-cover" />
          </div>
          <div className="grid flex-[1_1_520px] grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
            {c.voyageurs.steps.map((step) => (
              <div key={step.label} className="flex flex-col gap-1.5">
                <span className="font-owner-heading text-[15px] font-extrabold text-owner-gold-dark">{step.label}</span>
                <h3 className="font-owner-heading text-[19px] font-bold">{step.title}</h3>
                <p className="text-[15px]">
                  <RichText text={step.text} />
                </p>
              </div>
            ))}
          </div>
          <div className="flex w-full flex-wrap items-center gap-8 bg-owner-light-alt p-8">
            <Photo
              {...c.voyageurs.sensor.image}
              sizes="220px"
              className="h-auto w-[220px] max-w-full shrink-0 rounded-xl bg-white"
            />
            <div className="flex flex-[1_1_360px] flex-col gap-2">
              <span className="font-owner-heading text-[15px] font-extrabold text-owner-gold-dark">{c.voyageurs.sensor.label}</span>
              <h3 className="font-owner-heading text-[22px] font-bold">{c.voyageurs.sensor.title}</h3>
              <p>
                <RichText text={c.voyageurs.sensor.text} />
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Estimate call-to-action band */}
      <section aria-label={c.estimateBand.ariaLabel} className="bg-owner-grey">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-6 py-11">
          <div className="flex flex-[1_1_420px] flex-col gap-1.5 text-white">
            <span className="font-owner-heading text-[24px] leading-[1.2] font-extrabold sm:text-[26px]">{c.estimateBand.title}</span>
            <span className="text-owner-mist">{c.estimateBand.text}</span>
          </div>
          <a href="#contact" className={`${buttonYellow} px-7 py-4 text-[17px]`}>
            {c.estimateBand.cta}
          </a>
        </div>
      </section>

      {/* 03 · Check-in */}
      <section id="checkin" className={SECTION_OFFSET}>
        <BandHeader title={c.checkin.title} intro={c.checkin.intro} />
        <div className="mx-auto flex max-w-[1200px] flex-col gap-16 px-6 py-16">
          <div className="flex flex-col gap-5">
            <h3 className={h3}>{c.checkin.online.title}</h3>
            <p className="max-w-[820px]">
              <RichText text={c.checkin.online.text} />
            </p>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
              {c.checkin.online.steps.map((step) => (
                <div key={step.title} className="bg-owner-grey p-[22px] text-white">
                  <span className="font-owner-heading font-extrabold text-owner-yellow">{step.title}</span>
                  <p className="mt-1.5 text-[15px]">{step.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-10">
            <div className="flex-[1_1_380px]">
              <Photo {...c.checkin.inPerson.image} sizes="(min-width: 1024px) 480px, 100vw" className="aspect-square w-full object-cover" />
            </div>
            <div className="flex flex-[1_1_520px] flex-col gap-4">
              <h3 className={h3}>{c.checkin.inPerson.title}</h3>
              <p>
                <RichText text={c.checkin.inPerson.text} />
              </p>
              <ul className="list-disc [column-gap:28px] [columns:2_220px] pl-5">
                {c.checkin.inPerson.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <blockquote className="mt-2 rounded bg-owner-cream px-6 py-[22px]">
                <p className="italic">{c.checkin.inPerson.quote}</p>
                <footer className="mt-2 text-sm font-bold">{c.checkin.inPerson.quoteAuthor}</footer>
              </blockquote>
            </div>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-8">
            {c.checkin.extras.map((extra, i) => (
              <div key={extra.title} className="flex items-start gap-5">
                <Photo
                  {...extra.image}
                  sizes="120px"
                  className={
                    i === 0
                      ? "w-[120px] shrink-0 shadow-[0_4px_14px_rgba(0,0,0,0.15)]"
                      : "aspect-[3/4] w-[120px] shrink-0 object-cover"
                  }
                />
                <div className="flex flex-col gap-2">
                  <h3 className="font-owner-heading text-[22px] font-bold text-owner-grey">{extra.title}</h3>
                  <p className="text-[15px]">
                    <RichText text={extra.text} />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04 · Upkeep */}
      <section id="entretien" className={SECTION_OFFSET}>
        <BandHeader title={c.entretien.title} intro={c.entretien.intro} />
        <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-6 px-6 py-16">
          {c.entretien.cards.map((card) => (
            <div key={card.title} className="flex flex-col gap-3">
              <Photo {...card.image} sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3] w-full object-cover" />
              <h3 className="font-owner-heading text-xl font-bold">{card.title}</h3>
              <p className="text-[15px]">
                <RichText text={card.text} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Digital */}
      <section className="bg-owner-grey text-white">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6 py-[72px]">
          <h2 className="font-owner-heading text-[28px] font-extrabold sm:text-[34px]">{c.digital.title}</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-10">
            <div className="flex flex-col gap-3.5">
              <Photo
                {...c.digital.website.image}
                sizes="(min-width: 1024px) 560px, 100vw"
                className="w-full rounded-md shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
              />
              <h3 className="font-owner-heading text-[22px] font-bold text-owner-yellow">{c.digital.website.title}</h3>
              <p className="text-owner-mist">
                <RichText text={c.digital.website.text} />
              </p>
            </div>
            <div className="flex flex-wrap items-start gap-6">
              <Photo {...c.digital.app.image} sizes="250px" className="w-[250px]" />
              <div className="flex flex-[1_1_200px] flex-col gap-3.5">
                <h3 className="font-owner-heading text-[22px] font-bold text-owner-yellow">{c.digital.app.title}</h3>
                <p className="text-owner-mist">
                  <RichText text={c.digital.app.text} />
                </p>
                <ul className="list-disc pl-5 text-owner-mist">
                  {c.digital.app.items.map((item) => (
                    <li key={item}>
                      <RichText text={item} strongClassName="text-white" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section id="galerie" className={SECTION_OFFSET}>
        <div className="mx-auto flex max-w-[1200px] flex-col gap-7 px-6 pt-16 sm:pt-20">
          <div className="flex flex-col gap-2">
            <h2 className="font-owner-heading text-[30px] font-extrabold text-owner-grey sm:text-[36px]">{c.galerie.title}</h2>
            <p className="text-[17px]">{c.galerie.intro}</p>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-2.5">
            {c.galerie.photos.map((photo) => (
              <figure key={photo.src} className="relative">
                <Photo
                  src={photo.src}
                  alt={photo.alt}
                  sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="absolute bottom-0 left-0 bg-[rgba(29,34,38,0.82)] px-3 py-1.5 text-sm font-semibold text-white">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ — the first question holds the pricing card */}
      <section id="faq" className={SECTION_OFFSET}>
        <div className="mx-auto flex max-w-[900px] flex-col gap-3.5 px-6 py-16 sm:py-20">
          <h2 className="mb-3 font-owner-heading text-[30px] font-bold text-owner-grey sm:text-[36px]">{c.faq.title}</h2>
          <details className="group border border-owner-border px-[22px] py-[18px]">
            <summary className="cursor-pointer list-none text-[17px] font-bold [&::-webkit-details-marker]:hidden">
              {pricing.question}
            </summary>
            <div className="mt-4 overflow-hidden rounded-2xl border border-owner-border-light bg-white">
              <div className="flex flex-col gap-1 bg-owner-grey px-[30px] py-[26px] text-center text-white">
                <span className="font-owner-heading text-[26px] font-extrabold">{pricing.title}</span>
                <span className="text-owner-mist">{pricing.subtitle}</span>
              </div>
              <div className="flex flex-col gap-6 px-[30px] pt-7 pb-8">
                <ul className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-x-[22px] gap-y-2.5 text-[15px]">
                  {pricing.included.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Icon svg={OWNER_ICONS.check} className="mt-[3px]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col items-center gap-1.5 border-t border-owner-border-light pt-[22px] text-center">
                  <span className="font-owner-heading text-[56px] leading-none font-extrabold text-owner-grey">
                    {pricing.price}
                    <span className="text-2xl font-bold"> {pricing.priceSuffix}</span>
                  </span>
                  <span className="text-[17px] font-semibold">{pricing.priceLabel}</span>
                  <span className="text-[15px] text-owner-muted-dark">{pricing.priceNote}</span>
                  <span className="mt-1.5 rounded-full bg-owner-sky-tint px-3.5 py-1.5 text-[15px] font-bold text-owner-ink">
                    {pricing.noSetupFee}
                  </span>
                </div>
                <div className="flex flex-col gap-1 bg-owner-cream px-[18px] py-4 text-[15px]">
                  <strong>{pricing.cleaningTitle}</strong>
                  <span>{pricing.cleaningText}</span>
                </div>
                <a href="#contact" className={`${buttonYellow} self-center px-7 py-4 text-center text-[17px]`}>
                  {pricing.cta}
                </a>
              </div>
            </div>
          </details>
          {c.faq.items.map((item) => (
            <details key={item.question} className="border border-owner-border px-[22px] py-[18px]">
              <summary className="cursor-pointer list-none text-[17px] font-bold [&::-webkit-details-marker]:hidden">
                {item.question}
              </summary>
              <p className="mt-2.5">
                <RichText text={item.answer} />
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Contact + estimate form */}
      <section id="contact" className={`bg-owner-yellow ${SECTION_OFFSET}`}>
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-12 px-6 py-[72px]">
          <div className="flex flex-[1_1_440px] flex-col gap-[18px] text-owner-ink">
            <h2 className="font-owner-heading text-[30px] leading-[1.15] font-extrabold sm:text-[36px]">{c.contact.title}</h2>
            <p className="text-[17px]">
              <RichText text={c.contact.text} />
            </p>
            <div className="flex flex-col gap-2.5 text-[17px]">
              <span>
                <strong>{c.contact.addressLabel}</strong> {c.contact.address}
              </span>
              <span>
                <strong>{c.contact.emailLabel}</strong>{" "}
                <a href={`mailto:${c.contact.email}`} className="underline">
                  {c.contact.email}
                </a>
              </span>
              <div className="flex flex-col gap-2">
                <strong>{c.contact.phoneLabel}</strong>
                {c.contact.phones.map((phone, i) => (
                  <a key={phone.tel} href={`tel:${phone.tel}`} className="flex items-center gap-2.5 font-semibold no-underline">
                    <Icon svg={OWNER_ICONS.flags[i]} className="[&>svg]:border [&>svg]:border-black/15" />
                    <span>{phone.number}</span>
                    <span className="text-[15px] font-normal">{phone.language}</span>
                  </a>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={`tel:${c.contact.callTel}`}
                className="rounded-lg bg-owner-ink px-[26px] py-[15px] font-bold text-white no-underline hover:bg-black"
              >
                {c.contact.callCta}
              </a>
              <a
                href={`mailto:${c.contact.email}`}
                className="rounded-lg border-2 border-owner-ink px-6 py-[13px] font-bold text-owner-ink no-underline hover:bg-owner-ink/5"
              >
                {c.contact.emailCta}
              </a>
            </div>
            <Photo
              {...c.contact.image}
              sizes="(min-width: 1024px) 520px, 100vw"
              className="aspect-[16/10] w-full max-w-[520px] border-[6px] border-white object-cover"
            />
          </div>
          <div className="relative flex-[1_1_460px] rounded-xl bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.12)] sm:p-[30px]">
            <OwnerEstimateForm
              lang={lang}
              text={{ form: c.form, thanks: c.thanks, sending: c.sending, error: c.error }}
              privacyUrl={legal.privacy}
            />
          </div>
        </div>
      </section>

      {/* The page's own footer: legal links, shown as plain text until those
          pages exist. */}
      <footer className="bg-owner-ink text-sm text-owner-input">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-4 px-6 py-7">
          <span>{c.footer.copyright}</span>
          <span className="flex flex-wrap gap-[18px]">
            {/* Reopens the cookie choice; only shown once tracking is set up. */}
            <CookieSettingsButton className="cursor-pointer text-owner-input underline" />
            {legalLinks.map((link) =>
              link.url ? (
                <a key={link.label} href={link.url} className="text-owner-input underline">
                  {link.label}
                </a>
              ) : (
                <span key={link.label}>{link.label}</span>
              ),
            )}
          </span>
        </div>
      </footer>
    </div>
  );
}
