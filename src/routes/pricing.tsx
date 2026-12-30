import { createFileRoute, Link } from "@tanstack/react-router";
import { Phone, Check, X, Shield, Clock, Calculator } from "lucide-react";
import logoFinal from "@/assets/logo_final.png";

const SITE = "https://gomovers.com.au";

// No figures on this page: customers see their price after sending the quote form.

const INCLUDED = [
  "Two experienced movers",
  "The truck",
  "Fuel",
  "Moving blankets",
  "Trolleys and straps",
  "$50,000 transit insurance",
] as const;

const NOT_CHARGED = [
  "Fuel levy",
  "Equipment or blanket hire",
  "Weekend surcharge on standard hourly bookings",
  "Booking or admin fee",
] as const;

const PRICING_FAQ = [
  {
    q: "How much do removalists cost on the Gold Coast?",
    a: "It depends on the size of the home, the distance and the access at both addresses. Fill in the online form in about two minutes and your price appears on screen as soon as you send it.",
  },
  {
    q: "What is included in the hourly rate?",
    a: "Two experienced movers, the truck, fuel, moving blankets, trolleys and straps, and $50,000 transit insurance. There is no fuel levy, no equipment hire charge and no weekend surcharge on standard hourly bookings.",
  },
  {
    q: "When does the clock start and stop?",
    a: "GoMovers bills door-to-door: the time is counted from arrival at the pickup address to completion at the destination.",
  },
  {
    q: "Does the distance change the price?",
    a: "Yes. The price takes into account how far your addresses are from our base in Mermaid Beach. You see the full breakdown, with and without GST, when you send the form and before you book.",
  },
] as const;

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      {
        title: "Removalist Prices Gold Coast — How GoMovers Pricing Works",
      },
      {
        name: "description",
        content:
          "What your GoMovers price depends on and what the hourly rate includes: two movers, truck, fuel, blankets and trolleys. See your own price in 2 minutes.",
      },
      {
        property: "og:title",
        content: "Removalist Prices Gold Coast — How GoMovers Pricing Works",
      },
      {
        property: "og:description",
        content:
          "What your price depends on, what's included, and what GoMovers never charges for.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE}/pricing` },
    ],
    links: [{ rel: "canonical", href: `${SITE}/pricing` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${SITE}/pricing#faq`,
          mainEntity: PRICING_FAQ.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE },
            { "@type": "ListItem", position: 2, name: "Pricing", item: `${SITE}/pricing` },
          ],
        }),
      },
    ],
  }),
  component: PricingPage,
});

function SectionHeading({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
        {children}
      </h2>
    </div>
  );
}

function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center">
            <img src={logoFinal} alt="GoMovers" className="h-14 w-auto" />
          </Link>
          <a
            href="tel:0452261274"
            className="flex items-center gap-2 text-sm font-semibold text-primary"
          >
            <Phone className="h-4 w-4" /> 0452 261 274
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">
          Removalist prices on the Gold Coast
        </h1>

        {/* The paragraph below is written to be quotable on its own: it answers the
            question with numbers, in one place, without needing the rest of the page. */}
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          GoMovers charges an hourly rate for two movers and a truck, with fuel, moving
          blankets and trolleys included. Your price depends on the size of the home, the
          distance and the access. Send the form and it appears on screen straight away.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-brand px-5 py-3 text-sm font-bold text-brand-foreground shadow-sm transition-opacity hover:opacity-90"
          >
            See my price — 2 minutes
          </Link>
          <a
            href="tel:0452261274"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-5 py-3 text-sm font-bold text-primary shadow-sm"
          >
            Or call 0452 261 274
          </a>
        </div>

        {/* Included vs not charged */}
        <section className="mt-14">
          <SectionHeading icon={Shield}>What the rate covers</SectionHeading>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="mb-4 font-bold text-primary">Included in every hourly job</h3>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                {INCLUDED.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="mb-4 font-bold text-primary">What GoMovers never charges</h3>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                {NOT_CHARGED.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* How the total is worked out.

            TODO (Cristobal): this section is the highest-value content on the page and
            the one thing no competitor can copy — real average durations from your own
            4,200+ jobs. Replace the placeholder rows with your actual figures, e.g.
            "2-bed unit, Mermaid Beach to Burleigh, ground floor: 3–4 hrs".
            Until then the section deliberately states no durations rather than
            guessing at them. */}
        <section className="mt-14">
          <SectionHeading icon={Clock}>How your total is worked out</SectionHeading>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <p className="text-sm leading-relaxed text-muted-foreground">
              The total depends on the hours, door-to-door, and on the distance. How long a
              move takes depends on volume, stairs and lift access, parking distance and the
              drive between addresses.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Tell us the pickup and destination suburbs and the size of the home and
              you will see your price as soon as you send the form.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-brand px-5 py-3 text-sm font-bold text-brand-foreground shadow-sm transition-opacity hover:opacity-90"
            >
              See my price
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-14">
          <SectionHeading icon={Calculator}>Pricing questions</SectionHeading>

          <div className="flex flex-col gap-3">
            {PRICING_FAQ.map(({ q, a }) => (
              <details
                key={q}
                className="group rounded-2xl border border-border bg-card shadow-sm"
              >
                <summary className="cursor-pointer list-none px-5 py-4 font-semibold text-primary">
                  {q}
                </summary>
                <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">
                  {a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-14 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="font-bold text-primary">Serving</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Gold Coast (Mermaid Beach, Burleigh Heads, Broadbeach, Surfers Paradise,
            Robina, Southport and surrounds), Brisbane, and Byron Bay and the Northern
            Rivers — plus interstate Queensland–NSW relocations. Open Monday to Saturday,
            7am–5pm. Closed Sunday.
          </p>
          <p className="mt-3 text-sm">
            <Link to="/removalists" className="font-semibold text-brand hover:underline">
              See all areas we serve →
            </Link>
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            GoMovers · Unit 3/26 William St, Mermaid Beach QLD 4218 ·{" "}
            <a href="tel:0452261274" className="font-semibold text-primary">
              0452 261 274
            </a>{" "}
            ·{" "}
            <a href="mailto:contact@gomovers.com.au" className="font-semibold text-primary">
              contact@gomovers.com.au
            </a>{" "}
            ·{" "}
            <Link to="/privacy" className="font-semibold text-primary">
              Privacy Policy
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
