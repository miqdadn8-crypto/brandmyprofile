import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  MessageCircle,
  MousePointerClick,
  Search,
  Star,
  UserRoundSearch,
  Video,
  X,
} from "lucide-react";
import SEO from "@/components/SEO";
import { trackEvent } from "@/lib/analytics";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { organizationSchema, websiteSchema } from "@/lib/seo/organization";
import { RATING_SNAPSHOT, REVIEWS_COLLECTED, REVIEW_SNAPSHOT } from "@/lib/data/reviewsSnapshot";
import { cn } from "@/lib/utils";

// Landing page: 3-hour live LinkedIn workshop on Zoom (10 KWD) and the workshop + done-for-you
// headline & About bundle (15 KWD). Copy source: campaigns/linkedin-workshop/landing-page.md.
// Every action opens WhatsApp with the package prefilled; there is no form.
//
// SET THE DATE HERE. While NEXT_DATE is null the page says the date is confirmed on WhatsApp.
// Example: const NEXT_DATE: string | null = "Saturday 10 January 2027, 7–10 pm Kuwait time";
const NEXT_DATE: string | null = null;

const PATH = "/linkedin-workshop";
const CANONICAL_URL = `https://www.brandmyprofile.com${PATH}`;
const META_TITLE = "LinkedIn Workshop: 3 Hours Live on Zoom";
const META_DESCRIPTION =
  "A 3-hour live LinkedIn workshop on Zoom: fix your headline, About and keywords so recruiters find you. 10 KWD, or 15 KWD with your profile written for you.";

const MESSAGES = {
  general: "Hello BrandMyProfile, I'm interested in the 3-hour LinkedIn Workshop. Please send me the next date and the options.",
  workshop: "Hello BrandMyProfile, I'd like to book the LinkedIn Workshop (10 KWD). Please send me the next date and how to pay.",
  bundle: "Hello BrandMyProfile, I'd like to book the LinkedIn Workshop + Profile (15 KWD). Please send me the next date and how to pay.",
} as const;

type Pkg = keyof typeof MESSAGES;

const problems = [
  {
    title: "You apply and hear nothing.",
    body: "“I have applied for almost 600 jobs over LinkedIn” is a real post from a job seeker in Dubai. Applying harder doesn't fix a profile recruiters skip.",
  },
  {
    title: "Recruiters search, and you don't come up.",
    body: "A headline that says “Looking for new opportunities” has no job title and no keywords, so search passes over it.",
  },
  {
    title: "Your profile is your CV pasted in.",
    body: "People who paid for LinkedIn makeovers complain about exactly this: “just a copy and paste of the resume”. Recruiters read a profile differently from a CV.",
  },
];

const funnel = [
  { icon: Search, title: "They search", body: "A job title and a location." },
  { icon: UserRoundSearch, title: "Search matches words", body: "In your headline, job titles and skills." },
  { icon: Eye, title: "They scan results", body: "Only your photo, name and headline show." },
  { icon: MousePointerClick, title: "They open and message", body: "The profiles that fit. A few get a message." },
];

const agenda = [
  {
    hour: "Hour 1",
    title: "Get found",
    points: [
      "How recruiter search works",
      "Your headline",
      "The keywords for your target job",
      "Open to Work settings (recruiters only or public)",
    ],
  },
  {
    hour: "Hour 2",
    title: "Build it live",
    points: [
      "Photo and banner",
      "An About section in your own words",
      "Experience written as results, not your CV pasted in",
      "Skills and Featured",
    ],
  },
  {
    hour: "Hour 3",
    title: "Get replies",
    points: [
      "Connecting with recruiters in Kuwait and the GCC",
      "Messages that get answered",
      "Using LinkedIn Jobs well",
      "Live profile reviews and Q&A",
    ],
  },
];

const takeaways = [
  "Your updated profile, done during the session",
  "A keyword list for your target job",
  "Message templates for recruiters",
  "A one-page checklist",
];

const packages = [
  {
    key: "workshop" as Pkg,
    name: "Workshop",
    price: "10",
    featured: false,
    features: [
      "3-hour live workshop on Zoom",
      "Work on your own profile during the session",
      "Live Q&A",
      "Checklist and message templates",
    ],
    cta: "Book for 10 KWD",
  },
  {
    key: "bundle" as Pkg,
    name: "Workshop + Profile",
    price: "15",
    featured: true,
    features: [
      "Everything in the workshop",
      "We write your headline and About section for your target job",
      "Keyword optimization",
      "1 revision round",
      "Written by a person from your experience, not your CV pasted in",
    ],
    cta: "Book for 15 KWD",
  },
];

const forYou = [
  "You're job hunting in Kuwait or the GCC",
  "You're moving to the Gulf",
  "You're a fresher building your first profile",
  "You're changing role or industry",
];
const notForYou = [
  "You want a job guarantee (nobody honest can promise one)",
  "You want someone to run your LinkedIn account for you",
];

const faqs = [
  {
    q: "When is the next workshop?",
    a: NEXT_DATE
      ? `The next workshop is ${NEXT_DATE}. Book on WhatsApp to hold your seat.`
      : "We run it live on a set date. Message us on WhatsApp and we'll send the next date and time.",
  },
  {
    q: "Where does it happen?",
    a: "Live on Zoom. Join from a laptop if you can: it's easier to edit your profile while we go through it.",
  },
  { q: "What do I need?", a: "A LinkedIn account (a free one is fine) and your current CV." },
  {
    q: "What's the difference between 10 KWD and 15 KWD?",
    a: "Both include the full workshop. For 15 KWD a writer also rewrites your headline and About section for your target job, so the two parts recruiters see first are done for you.",
  },
  {
    q: "How do I pay?",
    a: "Book on WhatsApp and we'll confirm the date and send the payment details. You pay after the date is confirmed.",
  },
  {
    q: "Do you guarantee a job?",
    a: "No. We make your profile easy for recruiters to find and understand; nobody honest can promise a job.",
  },
  { q: "What language is it in?", a: "English." },
];

function WaButton({
  pkg,
  location,
  children,
  variant = "primary",
  className,
}: {
  pkg: Pkg;
  location: string;
  children: React.ReactNode;
  variant?: "primary" | "outline" | "light";
  className?: string;
}) {
  return (
    <a
      href={buildWhatsAppUrl(MESSAGES[pkg])}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        // ANALYTICS: WhatsApp booking click (the page's conversion). Package + location only.
        trackEvent("whatsapp_click", { page_type: "landing", service: "linkedin-workshop", package: pkg, cta_location: location })
      }
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        variant === "primary" && "bg-[#1f8f4e] text-white shadow-sm hover:bg-[#187a41]",
        variant === "outline" && "border-2 border-primary text-primary hover:bg-primary/5",
        variant === "light" && "bg-white text-primary hover:bg-white/90",
        className,
      )}
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      {children}
    </a>
  );
}

function ProfileCard({ kind }: { kind: "before" | "after" }) {
  const after = kind === "after";
  return (
    <figure
      className={cn(
        "overflow-hidden rounded-2xl border bg-white text-left shadow-sm",
        after ? "border-[#1f8f4e]/40 ring-2 ring-[#1f8f4e]/15" : "border-border",
      )}
    >
      <div className={cn("h-14", after ? "bg-[linear-gradient(90deg,hsl(var(--primary))_0%,hsl(192_70%_38%)_100%)]" : "bg-muted")} />
      <div className="px-5 pb-5">
        <div
          className={cn(
            "-mt-8 flex h-16 w-16 items-center justify-center rounded-full border-4 border-white text-xl font-semibold",
            after ? "bg-[hsl(var(--surface-teal-soft))] text-primary" : "bg-muted text-muted-foreground",
          )}
          aria-hidden="true"
        >
          {after ? "AK" : "?"}
        </div>
        <figcaption className="mt-2">
          <span
            className={cn(
              "mb-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide",
              after ? "bg-[#1f8f4e]/10 text-[#1f8f4e]" : "bg-accent/10 text-accent",
            )}
          >
            {after ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <X className="h-3.5 w-3.5" aria-hidden="true" />}
            {after ? "After" : "Before"}
          </span>
          <p className="font-semibold text-foreground">{after ? "Ahmad K." : "Ahmad K."}</p>
          <p className={cn("mt-0.5 text-sm leading-snug", after ? "font-medium text-foreground" : "text-muted-foreground")}>
            {after ? "Site Engineer | Oil & Gas and Infrastructure Projects | Kuwait" : "Looking for new opportunities | Open to work"}
          </p>
          <p className="mt-3 border-t border-border pt-3 text-sm leading-6 text-muted-foreground">
            <span className="font-semibold text-foreground">About: </span>
            {after
              ? "I plan and supervise site work on oil and gas and infrastructure projects: 6 years, 3 major contractors, zero lost-time incidents on my last two sites…"
              : "I am a hardworking and dedicated professional seeking a challenging role…"}
          </p>
        </figcaption>
      </div>
    </figure>
  );
}

export default function LinkedInWorkshop() {
  const heroCtaRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const [pastHero, setPastHero] = useState(false);
  const [atClose, setAtClose] = useState(false);
  const stickyVisible = pastHero && !atClose;

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const heroObs = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0));
    const closeObs = new IntersectionObserver(([e]) => setAtClose(e.isIntersecting));
    if (heroCtaRef.current) heroObs.observe(heroCtaRef.current);
    if (closingRef.current) closeObs.observe(closingRef.current);
    return () => {
      heroObs.disconnect();
      closeObs.disconnect();
    };
  }, []);

  useEffect(() => {
    // Same convention as StickyMobileCta: lets the consent bar step up above the sticky bar.
    // Off-screen controls must not be reachable by Tab or a screen reader.
    if (stickyRef.current) stickyRef.current.inert = !stickyVisible;
    if (stickyVisible) document.body.dataset.stickyCta = "on";
    else delete document.body.dataset.stickyCta;
    return () => {
      delete document.body.dataset.stickyCta;
    };
  }, [stickyVisible]);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${CANONICAL_URL}#webpage`,
        name: META_TITLE,
        description: META_DESCRIPTION,
        url: CANONICAL_URL,
        isPartOf: { "@id": websiteSchema["@id"] },
      },
      {
        "@type": "Course",
        "@id": `${CANONICAL_URL}#course`,
        name: "LinkedIn Workshop: Get Found by Recruiters",
        description: META_DESCRIPTION,
        inLanguage: "en",
        provider: { "@id": organizationSchema["@id"] },
        offers: packages.map((p) => ({
          "@type": "Offer",
          name: p.name,
          price: p.price,
          priceCurrency: "KWD",
          category: "Paid",
          url: CANONICAL_URL,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      organizationSchema,
    ],
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <SEO
        title={META_TITLE}
        description={META_DESCRIPTION}
        path={PATH}
        keywords="linkedin workshop, linkedin workshop kuwait, linkedin profile optimization, linkedin training kuwait, linkedin profile writing"
        structuredData={structuredData}
      />

      {/* Lean header: logo + one action. No nav: every link is an exit. */}
      <header className="border-b border-border bg-white/95">
        <div className="section-container flex h-16 items-center justify-between gap-3">
          <Link to="/kuwait" aria-label="BrandMyProfile home" className="flex items-center">
            <img src="/brandmyprofile-logo.png" alt="BrandMyProfile" width={160} height={40} className="h-9 w-auto" />
          </Link>
          <WaButton pkg="general" location="header" variant="outline" className="min-h-10 px-4 py-2 text-sm">
            <span><span className="hidden sm:inline">Ask on </span>WhatsApp</span>
          </WaButton>
        </div>
      </header>

      <main>
        {/* 1 HERO */}
        <section className="border-b border-border bg-[linear-gradient(135deg,hsl(var(--surface-teal-soft))_0%,hsl(var(--background))_55%,hsl(var(--surface-warm))_100%)]">
          <div className="section-container grid items-center gap-10 py-10 md:py-16 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-4 py-2 text-sm font-semibold text-primary">
                <Video className="h-4 w-4" aria-hidden="true" /> Live LinkedIn Workshop · 3 hours on Zoom
              </div>
              <h1 className="font-serif text-[clamp(2.25rem,7vw,4rem)] font-semibold leading-[1.05] tracking-normal">
                Get Found by Recruiters on LinkedIn
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground md:text-xl">
                A 3-hour live workshop where you fix your LinkedIn profile with us, step by step. Add 5 KWD and we write your
                headline and About section for you.
              </p>
              <div ref={heroCtaRef} className="mt-7 flex flex-col gap-3 sm:flex-row">
                <WaButton pkg="general" location="hero">Book my seat on WhatsApp</WaButton>
                <a
                  href="#seats"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-primary hover:underline"
                >
                  See what's included <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-foreground/80">
                <li className="inline-flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                  {RATING_SNAPSHOT.rating} on Google ({RATING_SNAPSHOT.totalReviews} reviews)
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Video className="h-4 w-4 text-primary" aria-hidden="true" /> Live on Zoom
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" /> From 10 KWD
                </li>
              </ul>
              <p className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white/80 px-3 py-2 text-sm text-foreground">
                <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
                {NEXT_DATE ? (
                  <span>
                    <strong>Next workshop:</strong> {NEXT_DATE}
                  </span>
                ) : (
                  <span>Next date confirmed on WhatsApp</span>
                )}
              </p>
            </div>
            <div className="relative mx-auto w-full max-w-md">
              <div className="space-y-4">
                <div className="opacity-90 sm:-rotate-1">
                  <ProfileCard kind="before" />
                </div>
                <div className="sm:ml-8 sm:rotate-1">
                  <ProfileCard kind="after" />
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-muted-foreground">Example profile, not a real person.</p>
            </div>
          </div>
        </section>

        {/* 2 PROBLEM */}
        <section className="py-14 md:py-20">
          <div className="section-container">
            <h2 className="max-w-2xl font-serif text-3xl font-semibold md:text-4xl">Why your LinkedIn isn't bringing calls</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {problems.map((p, i) => (
                <article key={p.title} className="rounded-2xl border border-border bg-card p-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/10 font-semibold text-accent">{i + 1}</span>
                  <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
                  <p className="mt-2 leading-7 text-muted-foreground">{p.body}</p>
                </article>
              ))}
            </div>
            <p className="mt-8 max-w-2xl text-lg font-medium">
              All three are fixable in one sitting, once someone shows you what recruiters actually look at.
            </p>
          </div>
        </section>

        {/* 3 INFOGRAPHIC: recruiter funnel */}
        <section className="border-y border-border bg-[hsl(var(--surface-teal-soft))] py-14 md:py-20">
          <div className="section-container">
            <h2 className="font-serif text-3xl font-semibold md:text-4xl">How a recruiter finds you on LinkedIn</h2>
            <ol className="mt-10 grid gap-4 md:grid-cols-4">
              {funnel.map((step, i) => (
                <li key={step.title} className="relative">
                  <div
                    className={cn(
                      "h-full rounded-2xl border bg-white p-5",
                      i === 1 || i === 2 ? "border-accent/40 ring-2 ring-accent/10" : "border-border",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
                        <step.icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-semibold text-muted-foreground">Step {i + 1}</span>
                    </div>
                    <h3 className="mt-4 font-semibold">{step.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.body}</p>
                    {(i === 1 || i === 2) && (
                      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-accent">Most profiles are lost here</p>
                    )}
                  </div>
                  {i < funnel.length - 1 && (
                    <ArrowRight
                      className="absolute -right-3.5 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rounded-full bg-white text-primary md:block"
                      aria-hidden="true"
                    />
                  )}
                </li>
              ))}
            </ol>
            <p className="mt-6 text-base font-medium">Most profiles are lost at step 2 or 3. The workshop fixes both.</p>
          </div>
        </section>

        {/* 5 AGENDA timeline */}
        <section className="py-14 md:py-20">
          <div className="section-container">
            <h2 className="font-serif text-3xl font-semibold md:text-4xl">What we cover in 3 hours</h2>
            <div className="mt-6 flex h-3 overflow-hidden rounded-full" aria-hidden="true">
              <div className="w-1/3 bg-primary" />
              <div className="w-1/3 bg-[hsl(192_70%_38%)]" />
              <div className="w-1/3 bg-[#1f8f4e]" />
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {agenda.map((block, i) => (
                <article key={block.hour} className="rounded-2xl border border-border bg-card p-6">
                  <p
                    className={cn(
                      "text-sm font-semibold uppercase tracking-wide",
                      i === 0 && "text-primary",
                      i === 1 && "text-[hsl(192_70%_38%)]",
                      i === 2 && "text-[#1f8f4e]",
                    )}
                  >
                    {block.hour}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold">{block.title}</h3>
                  <ul className="mt-4 space-y-2.5">
                    {block.points.map((pt) => (
                      <li key={pt} className="flex gap-2.5 leading-6">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <div className="mt-8 rounded-2xl border border-primary/20 bg-[hsl(var(--surface-teal-soft))] p-6">
              <h3 className="font-semibold">You leave with</h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {takeaways.map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1f8f4e]" aria-hidden="true" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 6 OFFER */}
        <section id="seats" className="scroll-mt-4 border-t border-border bg-[hsl(var(--surface-warm))] py-14 md:py-20">
          <div className="section-container">
            <h2 className="font-serif text-3xl font-semibold md:text-4xl">Choose your seat</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:mx-auto lg:max-w-4xl">
              {packages.map((p) => (
                <article
                  key={p.key}
                  className={cn(
                    "relative flex flex-col rounded-3xl border bg-white p-7",
                    p.featured ? "border-[#1f8f4e] shadow-lg ring-2 ring-[#1f8f4e]/20 order-first" : "border-border",
                  )}
                >
                  {p.featured && (
                    <span className="absolute -top-3 left-7 rounded-full bg-[#1f8f4e] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                      Recommended
                    </span>
                  )}
                  <h3 className="text-xl font-semibold">{p.name}</h3>
                  <p className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-serif text-5xl font-semibold">{p.price}</span>
                    <span className="text-lg font-semibold text-muted-foreground">KWD</span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-3">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2.5 leading-6">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[#1f8f4e]" aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  {p.featured && (
                    <p className="mt-5 text-sm text-muted-foreground">
                      The profile rewrite is our Basic LinkedIn package (5 KWD), added to your seat.
                    </p>
                  )}
                  <WaButton
                    pkg={p.key}
                    location="pricing"
                    variant={p.featured ? "primary" : "outline"}
                    className="mt-6 w-full"
                  >
                    {p.cta}
                  </WaButton>
                </article>
              ))}
            </div>
            <p className="mx-auto mt-6 max-w-2xl text-center font-medium">
              Book on WhatsApp first. We confirm the date, time and payment before you pay anything.
            </p>
          </div>
        </section>

        {/* 7 PROOF */}
        <section className="py-14 md:py-20">
          <div className="section-container">
            <h2 className="font-serif text-3xl font-semibold md:text-4xl">Rated {RATING_SNAPSHOT.rating} on Google</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {REVIEW_SNAPSHOT.map((r) => (
                <blockquote key={r.author} className="rounded-2xl border border-border bg-card p-6">
                  <div className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-3 whitespace-pre-line text-lg leading-8">{r.text}</p>
                  <footer className="mt-3 text-sm font-semibold text-muted-foreground">{r.author}, Google review</footer>
                </blockquote>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              {RATING_SNAPSHOT.rating} from {RATING_SNAPSHOT.totalReviews} Google reviews, {REVIEWS_COLLECTED}.
            </p>
          </div>
        </section>

        {/* 8 FIT */}
        <section className="border-y border-border bg-[hsl(var(--surface-teal-soft))] py-14 md:py-20">
          <div className="section-container grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-white p-6">
              <h2 className="text-xl font-semibold">This workshop is for you if</h2>
              <ul className="mt-4 space-y-3">
                {forYou.map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#1f8f4e]" aria-hidden="true" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-white p-6">
              <h2 className="text-xl font-semibold">It's not for you if</h2>
              <ul className="mt-4 space-y-3">
                {notForYou.map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <X className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 9 FAQ */}
        <section className="py-14 md:py-20">
          <div className="section-container max-w-3xl">
            <h2 className="font-serif text-3xl font-semibold md:text-4xl">Questions</h2>
            <div className="mt-6 divide-y divide-border rounded-2xl border border-border">
              {faqs.map((f) => (
                <details key={f.q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                    {f.q}
                    <span className="text-xl text-primary transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-3 leading-7 text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 10 CLOSING CTA */}
        <section ref={closingRef} className="bg-primary py-14 text-white md:py-20">
          <div className="section-container text-center">
            <h2 className="font-serif text-3xl font-semibold md:text-4xl">Ready to be found by recruiters?</h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-white/85">
              Book your seat on WhatsApp. We'll confirm the date before you pay.
            </p>
            <WaButton pkg="general" location="closing" variant="light" className="mt-7">
              Yes, book my seat
            </WaButton>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 pb-24 sm:pb-8">
        <div className="section-container flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} BrandMyProfile · Online career services, Kuwait</p>
          <nav className="flex gap-4" aria-label="Legal">
            <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link to="/terms" className="hover:text-foreground">Terms</Link>
          </nav>
        </div>
      </footer>

      {/* Phone sticky bar: appears once the hero buttons scroll away, hides at the closing CTA. */}
      <div
        ref={stickyRef}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 p-3 backdrop-blur transition-transform duration-200 sm:hidden",
          stickyVisible ? "translate-y-0" : "pointer-events-none translate-y-full",
        )}
      >
        <WaButton pkg="general" location="sticky" className="w-full">
          Book on WhatsApp · from 10 KWD
        </WaButton>
      </div>
    </div>
  );
}
