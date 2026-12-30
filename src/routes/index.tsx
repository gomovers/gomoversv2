import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useCallback, useRef } from "react";
import useEmblaCarousel from "embla-carousel-react";
import heroMover from "@/assets/hero-mover.jpg";
import logoFinal from "@/assets/logo_final.png";
import { Truck, Home, Building2, Package, Piano, Sofa, Shield, Star, Phone, ArrowLeft, MapPin, User, Mail, ChevronLeft, ChevronRight, Instagram, Facebook } from "lucide-react";
import { checkMobile } from "@/lib/phone";
import { checkAddress } from "@/lib/address";
import { createBooking } from "@/server/createBooking";
import { closedDays } from "@/server/onlineBooking";
import { DateField } from "@/components/DateField";
import { GuideDownload } from "@/components/GuideDownload";
import { ClientOnly } from "@/components/ClientOnly";
import { num, rating, roundedTotal, total, useReviews } from "@/lib/reviews";
import { AREAS } from "@/data/areas";
import { SERVICES } from "@/data/services";
import { gaEvent } from "@/lib/analytics";
import { CALL_OUT_MIN, money, TRUCKS, type Estimate } from "@/data/pricing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Removalists Gold Coast & Brisbane | GoMovers" },
      { name: "description", content: "Removalists on the Gold Coast, Brisbane and Byron Bay. 2 movers + truck, fuel and blankets included. See your price in 2 minutes. 4.9★ from 1,700+ reviews." },
    ],
    links: [{ rel: "canonical", href: "https://gomovers.com.au/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            { "@type": "Question", "name": "How much do removalists cost on the Gold Coast?", "acceptedAnswer": { "@type": "Answer", "text": "It depends on the size of the home, the distance and the access. Fuel, blankets and trolleys are included. Fill in the 2-minute form and your price appears on screen." } },
            { "@type": "Question", "name": "What areas do you cover?", "acceptedAnswer": { "@type": "Answer", "text": "Gold Coast, Brisbane, Byron Bay and surrounds, including interstate Queensland–NSW relocations." } },
            { "@type": "Question", "name": "What's included in the hourly rate?", "acceptedAnswer": { "@type": "Answer", "text": "Two professional movers, a truck, fuel, moving blankets and trolleys. Fully insured up to $50k." } },
            { "@type": "Question", "name": "Are you insured?", "acceptedAnswer": { "@type": "Answer", "text": "Yes — every move is covered by $50,000 transit insurance." } },
            { "@type": "Question", "name": "How do I get a quote?", "acceptedAnswer": { "@type": "Answer", "text": "Fill in the online form in about 2 minutes and your price appears on screen. No spam." } },
          ],
        }),
      },
    ],
  }),
  component: Index,
});

const services = [
  {
    id: "local",
    icon: Home,
    title: "Local Move (4.5t Truck)",
    desc: "Studio, 1-bed and 2-bed homes — 2 movers, fuel, blankets and trolleys included.",
    price: "get your price",
  },
  {
    id: "large",
    icon: Truck,
    title: "Larger Homes (8.2t Truck)",
    desc: "3-bed, 4-bed and family homes. More space, fewer trips.",
    price: "get your price",
  },
  {
    id: "office",
    icon: Building2,
    title: "Office & Commercial",
    desc: "After-hours and weekend moves so your team is back to work Monday morning.",
    price: "custom quote",
  },
  {
    id: "packing",
    icon: Package,
    title: "Packing Service",
    desc: "Full or partial packing with eco-friendly materials. We pack so you don't have to.",
    price: "add-on",
  },
  {
    id: "piano",
    icon: Piano,
    title: "Piano & Antiques",
    desc: "Specialist crews trained for pianos, marble, vintage furniture and fragile pieces.",
    price: "specialist",
  },
  {
    id: "single",
    icon: Sofa,
    title: "Single-Item Delivery",
    desc: "Sold a couch on Marketplace? We'll move it across town, priced by distance.",
    price: "get a quote",
  },
];

const excluded = [
  "Asbestos", "Batteries", "Chemicals", "Explosives",
  "Flammables", "Paint", "Toxic Waste", "Weapons", "Tyres", "Marble Slabs",
];

type ReviewSource = "Airtasker" | "Google";

const reviews: { name: string; source: ReviewSource; text: string }[] = [
  {
    name: "Jason T.",
    source: "Airtasker",
    text: "These guys were exceptional! They went over and above, nothing was too much hassle. We moved from Manly — a house with lots of stairs, they moved our entire house, piano, white goods, all boxes etc, and drove to Tallebudgera valley. They were lovely to our baby too. Highly recommend and will use again!",
  },
  {
    name: "Marie Luise von Koeller",
    source: "Google",
    text: "I relocated from Gold Coast to Brisbane and they offered the best and most reliable service. They got in on time, were very detail-oriented with my things, clean, organized and efficient. Everything came perfect! Really recommend for anyone looking to move!",
  },
  {
    name: "Nikki V.",
    source: "Airtasker",
    text: "Thanks so much Cristobal for arriving early, working hard in the heavy rain, and being flexible to take some things to storage and donation. Great job team!",
  },
  {
    name: "Albert Averdunk",
    source: "Google",
    text: "Best movers ever, always on time, wrap sensitive furniture, and very friendly.",
  },
  {
    name: "Esther-Jeff L.",
    source: "Airtasker",
    text: "Arrived on time and able to move everything within the quoted hours. Communication was very easy. Definitely recommend!",
  },
  {
    name: "Simone Bennett-Smith",
    source: "Google",
    text: "I have complete confidence in recommending Gomovers — I have used the team several times over the past six months to move a large family home filled with heavy furniture: antique pieces, large cabinets, delicate art works and fragile items…",
  },
  {
    name: "Freddie J.",
    source: "Airtasker",
    text: "Cristobal and Vini were awesome — did a great job and would highly recommend them!!",
  },
  {
    name: "Pruthvi R.",
    source: "Airtasker",
    text: "They are really great guys. I would highly recommend.",
  },
];

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center">
          <img src={logoFinal} alt="GoMovers" className="h-14 w-auto" />
        </div>
        <div className="hidden items-center gap-6 md:flex">
          <a href="tel:0452261274" className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Phone className="h-4 w-4" /> 0452 261 274
          </a>
          <button className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
            Sign in
          </button>
        </div>
      </div>
    </header>
  );
}

function SocialProofBadges() {
  const reviews = useReviews();
  return (
    <div className="mt-10 hidden flex-wrap items-center justify-center gap-4 lg:flex">
      <a
        href="https://www.airtasker.com/users/cristobal-c-6158778/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 rounded-2xl border border-brand bg-card px-5 py-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <Star className="h-5 w-5 fill-current text-brand" />
        <span className="text-sm font-bold text-primary">{reviews.airtasker.rating.toFixed(1)} on Airtasker</span>
        <span className="text-sm text-muted-foreground">· {num(reviews.airtasker.count)} reviews</span>
      </a>
      <a
        href="https://maps.app.goo.gl/FZpwTAAiWAGw77gd8"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 rounded-2xl border border-border bg-card px-5 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
      >
        <Star className="h-5 w-5 fill-current text-brand" />
        <span className="text-sm font-bold text-primary">{reviews.google.rating.toFixed(1)} on Google</span>
        <span className="text-sm text-muted-foreground">· {num(reviews.google.count)} reviews</span>
      </a>
    </div>
  );
}

function TestimonialsCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAutoplay = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      emblaApi?.scrollNext();
    }, 5000);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    if (isPaused) {
      if (intervalRef.current) clearInterval(intervalRef.current);
    } else {
      startAutoplay();
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [emblaApi, isPaused, startAutoplay]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <section className="mt-20">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
            <Star className="h-5 w-5 fill-current text-brand" />
          </div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
            What our customers say
          </h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={scrollPrev}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-sm transition hover:border-brand hover:text-brand"
            aria-label="Previous review"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={scrollNext}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-sm transition hover:border-brand hover:text-brand"
            aria-label="Next review"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={emblaRef}
        className="overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="flex">
          {reviews.map((review, i) => (
            <div
              key={i}
              className="min-w-0 flex-[0_0_100%] px-1 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
            >
              <div className="mx-2 flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-current text-brand" />
                    ))}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      review.source === "Airtasker"
                        ? "bg-brand text-brand-foreground"
                        : "bg-primary text-primary-foreground"
                    }`}
                  >
                    {review.source}
                  </span>
                </div>
                <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                  "{review.text}"
                </p>
                <p className="text-sm font-bold text-primary">{review.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Index() {
  return (
    <IndexPage />
  );
}

type ServiceId = typeof services[number]["id"];

function BookingPanel() {
  const [selected, setSelected] = useState<ServiceId | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [book, setBook] = useState<{ token: string; deposit: number } | null>(null);
  const [date, setDate] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      const result = await createBooking({
        data: {
          service: selected!,
          origin: fd.get("origin") as string,
          destination: fd.get("destination") as string,
          size: fd.get("size") as string,
          preferred_date: fd.get("date") as string,
          name: fd.get("name") as string,
          phone: fd.get("phone") as string,
          email: fd.get("email") as string,
        },
      });
      setEstimate(result.estimate);
      setBook(result.book);
      setSubmitted(true);
      const w = window as typeof window & { fbq?: (...args: unknown[]) => void };
      if (w.fbq) w.fbq("track", "Lead");
      gaEvent("generate_lead");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (selected) {
    const svc = services.find((s) => s.id === selected)!;
    const Icon = svc.icon;
    return (
      <div>
        <button
          onClick={() => { setSelected(null); setSubmitted(false); }}
          className="mb-4 flex items-center gap-2 text-sm font-semibold text-primary hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" /> Back to services
        </button>

        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-border bg-secondary p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-brand-foreground">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Step 2 of 2</p>
            <h3 className="font-bold text-primary">{svc.title}</h3>
          </div>
        </div>

        {submitted ? (
          <div
            role="status"
            className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand text-brand-foreground">
              ✓
            </div>
            <h3 className="mt-3 text-lg font-bold text-primary">Request received</h3>
            {estimate && <EstimateSummary estimate={estimate} />}
            {book ? (
              <>
                <p className="mt-5 text-sm text-primary">
                  Lock in your day with a <strong>{money(book.deposit)} deposit</strong>. It comes off
                  your final bill.
                </p>
                <Link
                  to="/book/$token"
                  reloadDocument // leaves Google and Meta behind: the address is private
                  params={{ token: book.token }}
                  className="mt-3 block rounded-xl bg-brand px-5 py-3 text-base font-bold text-brand-foreground shadow-sm transition hover:opacity-90"
                >
                  Choose your time and book →
                </Link>
                <p className="mt-3 text-sm text-muted-foreground">
                  Not ready yet? We'll contact you to help you book.
                </p>
              </>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                We'll contact you to confirm availability and your final price before you book.
              </p>
            )}
          </div>
        ) : (
          <form ref={form} onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field icon={MapPin} label="Pick-up address" name="origin" placeholder="e.g. 12 Smith St, Robina" onChange={checkAddress} />
            <Field icon={MapPin} label="Drop-off address" name="destination" placeholder="e.g. 8 Beach Rd, Burleigh Heads" onChange={checkAddress} />

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField label="Move size" name="size">
                <option value="">Select size</option>
                <option>Studio</option>
                <option>1 Bedroom</option>
                <option>2 Bedrooms</option>
                <option>3 Bedrooms</option>
                <option>4+ Bedrooms</option>
                <option>Office</option>
              </SelectField>
              <div>
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Preferred date
                </span>
                <DateField
                  id="date"
                  name="date"
                  label="Preferred date"
                  value={date}
                  onChange={setDate}
                  load={() => {
                    const fd = new FormData(form.current!);
                    const get = (k: string) => String(fd.get(k) ?? "").slice(0, 200);
                    return closedDays({
                      data: { size: get("size"), origin: get("origin"), destination: get("destination") },
                    });
                  }}
                  className="rounded-xl border border-border bg-card px-3 py-2.5 text-sm outline-none focus-visible:border-brand"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field icon={User} label="Your name" name="name" placeholder="Full name" />
              <Field icon={Phone} label="Mobile" name="phone" type="tel" placeholder="04xx xxx xxx" autoComplete="tel" onChange={checkMobile} />
            </div>

            <Field icon={Mail} label="Email" name="email" type="email" placeholder="you@example.com" />

            {error && (
              <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 rounded-xl bg-brand px-5 py-3 text-base font-bold text-brand-foreground shadow-sm transition hover:opacity-90 disabled:opacity-60"
            >
              {isLoading ? "Sending…" : "See my hourly rate →"}
            </button>
            <p className="text-center text-xs text-muted-foreground">
              No spam. Your price appears as soon as you submit.
            </p>
          </form>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-brand-foreground">
          <Truck className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Step 1 of 2</p>
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
            Select your service
          </h2>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {services.map(({ id, icon: Icon, title, desc, price }) => (
          <button
            key={id}
            onClick={() => setSelected(id)}
            className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary transition group-hover:bg-brand group-hover:text-brand-foreground">
              <Icon className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-bold text-primary">{title}</h3>
                <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {price}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function EstimateSummary({ estimate }: { estimate: Estimate }) {
  const { hourly, callOut, minHours } = estimate;
  const rows: [string, string, string | null][] = [];
  if (hourly) {
    for (const t of TRUCKS) {
      rows.push([
        `${t.name} (${t.volume} m³)`,
        `${money(t.hourly)}/hr + GST`,
        "2 movers",
      ]);
    }
    rows.push(
      callOut === null
        ? ["Call-out fee", "To be confirmed", `from ${money(CALL_OUT_MIN)} + GST`]
        : ["Call-out fee", `${money(callOut)} + GST`, "charged once"],
    );
    if (callOut !== null) rows.push(["Minimum", `${minHours} hours`, null]);
  } else {
    rows.push(["Your price", "Quoted for your job", "We'll send it to you before you book"]);
  }
  return (
    <dl className="mx-auto mt-4 max-w-sm text-left text-sm">
      {rows.map(([label, value, note]) => (
        <div
          key={label}
          className="flex justify-between gap-4 border-b border-border py-2 last:border-0"
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right font-bold text-primary">
            {value}
            {note && (
              <span className="block text-xs font-normal text-muted-foreground">{note}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Field({ icon: Icon, label, name, type = "text", placeholder, autoComplete, onChange }: { icon: React.ComponentType<{ className?: string }>; label: string; name: string; type?: string; placeholder?: string; autoComplete?: string; onChange?: React.ChangeEventHandler<HTMLInputElement> }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 focus-within:border-brand">
        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          name={name}
          type={type}
          required
          placeholder={placeholder}
          autoComplete={autoComplete}
          onChange={onChange}
          className="w-full bg-transparent text-sm text-primary outline-none placeholder:text-muted-foreground"
        />
      </div>
    </label>
  );
}

function SelectField({ label, name, children }: { label: string; name: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <select
        name={name}
        required
        className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-primary outline-none focus:border-brand"
      >
        {children}
      </select>
    </label>
  );
}

function IndexPage() {
  const reviews = useReviews();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="mx-auto max-w-7xl px-6 py-10 lg:py-16">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">
          Gold Coast &amp; Brisbane Removalists
        </h1>
        <p className="mb-8 mt-2 text-sm text-muted-foreground">
          Fill in the form and see your price in 2 minutes.
        </p>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
          {/* LEFT: Hero image with review badge */}
          <div className="relative overflow-hidden rounded-3xl shadow-xl ring-1 ring-border">
            <img
              src={heroMover}
              alt="GoMovers truck and mover ready for a Gold Coast removalist job"
              className="h-full max-h-[640px] w-full object-cover"
              width={1280}
              height={1280}
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl bg-background/95 px-5 py-3 shadow-lg backdrop-blur">
              <div className="flex items-center gap-1 text-brand">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-current" />
                ))}
              </div>
              <span className="text-sm font-semibold text-primary">
                {rating(reviews)} · {num(total(reviews))} reviews
              </span>
            </div>
          </div>

          {/* Mobile-only compact badges — sits between hero and booking on small screens */}
          <div className="flex gap-2 lg:hidden">
            <a
              href="https://www.airtasker.com/users/cristobal-c-6158778/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-brand bg-card px-3 py-2 shadow-sm transition active:scale-95"
            >
              <Star className="h-3.5 w-3.5 shrink-0 fill-current text-brand" />
              <span className="text-[13px] font-bold text-primary">{reviews.airtasker.rating.toFixed(1)} Airtasker</span>
              <span className="text-[13px] text-muted-foreground">· {num(reviews.airtasker.count)}</span>
            </a>
            <a
              href="https://maps.app.goo.gl/FZpwTAAiWAGw77gd8"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 shadow-sm transition hover:border-brand active:scale-95"
            >
              <Star className="h-3.5 w-3.5 shrink-0 fill-current text-brand" />
              <span className="text-[13px] font-bold text-primary">{reviews.google.rating.toFixed(1)} Google</span>
              <span className="text-[13px] text-muted-foreground">· {num(reviews.google.count)}</span>
            </a>
          </div>

          {/* RIGHT: Service selector */}
          <div id="quote-form" className="flex flex-col scroll-mt-6 lg:col-start-2">
            <BookingPanel />

            {/* Trust badges */}
            <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-secondary p-4 sm:grid-cols-4">
              {[
                { label: `${roundedTotal(reviews)} reviews`, icon: Star },
                { label: "4,200+ moves served", icon: Truck },
                { label: "Fully insured $50k", icon: Shield },
                { label: "Door-to-door billing", icon: Home },
              ].map(({ label, icon: Icon }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-brand" />
                  <span className="text-xs font-semibold text-primary">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Social proof badges */}
        <SocialProofBadges />

        {/* Testimonials carousel — client-only: embla needs DOM */}
        <ClientOnly><TestimonialsCarousel /></ClientOnly>

        {/* Excluded items */}
        <section className="mt-20">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
              <Shield className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
              Items we can't move
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {excluded.map((item) => (
              <div
                key={item}
                className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-5 text-center shadow-sm"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                  <Shield className="h-5 w-5" />
                </div>
                <span className="text-sm font-semibold text-primary">{item}</span>
              </div>
            ))}
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Australian transport regulations prevent us from moving these. Contact a specialist service.
          </p>
        </section>

        {/* Areas we serve */}
        <section className="mt-20">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
              <MapPin className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
              Areas we serve
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="mb-2 font-bold text-primary">Gold Coast</h3>
              <p className="text-sm text-muted-foreground">
                Local removalists across the Gold Coast — Mermaid Beach, Burleigh Heads,
                Broadbeach, Surfers Paradise, Robina and surrounds. Studio to family-home
                moves, 2 movers + truck.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="mb-2 font-bold text-primary">Brisbane</h3>
              <p className="text-sm text-muted-foreground">
                Trusted Brisbane removalists for homes and offices. Reliable, on-time crews
                with door-to-door billing.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="mb-2 font-bold text-primary">Byron Bay</h3>
              <p className="text-sm text-muted-foreground">
                Removalists serving Byron Bay and the Northern Rivers, plus Gold Coast–Byron
                and Brisbane–Byron relocations.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {AREAS.map((a) => (
              <Link
                key={a.slug}
                to="/removalists/$area"
                params={{ area: a.slug }}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-primary hover:border-brand"
              >
                Removalists {a.name}
              </Link>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {SERVICES.map((sv) => (
              <Link
                key={sv.slug}
                to="/services/$service"
                params={{ service: sv.slug }}
                className="rounded-full border border-border bg-secondary px-4 py-2 text-sm font-semibold text-primary hover:border-brand"
              >
                {sv.name}
              </Link>
            ))}
            <Link
              to="/pricing"
              className="rounded-full border border-border bg-secondary px-4 py-2 text-sm font-semibold text-primary hover:border-brand"
            >
              How pricing works
            </Link>
          </div>
        </section>

        {/* Why choose GoMovers */}
        <section className="mt-12">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
              <Shield className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
              Why choose GoMovers
            </h2>
          </div>
          <p className="max-w-2xl leading-relaxed text-muted-foreground">
            GoMovers charges an honest hourly rate, and you see your full price before you
            book. No fuel levies. Every job includes 2 experienced movers, a truck,
            fuel, blankets and trolleys. We're fully insured up to $50,000 and have earned
            {rating(reviews)} stars from {roundedTotal(reviews)} reviews across Airtasker and Google.
          </p>
        </section>

        {/* Guide download */}
        <div className="mt-8">
          <GuideDownload compact source="home-page" />
        </div>

        {/* FAQ */}
        <section className="mt-12 mb-4">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
              <Star className="h-5 w-5 fill-current text-brand" />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
              Frequently asked questions
            </h2>
          </div>
          <div className="flex max-w-2xl flex-col gap-3">
            {[
              { q: "How much do removalists cost on the Gold Coast?", a: "It depends on the size of the home, the distance and the access. Fuel, blankets and trolleys are included. Fill in the 2-minute form and your price appears on screen." },
              { q: "What areas do you cover?", a: "Gold Coast, Brisbane, Byron Bay and surrounds, including interstate Queensland–NSW relocations." },
              { q: "What's included in the hourly rate?", a: "Two professional movers, a truck, fuel, moving blankets and trolleys. Fully insured up to $50k." },
              { q: "Are you insured?", a: "Yes — every move is covered by $50,000 transit insurance." },
              { q: "How do I get a quote?", a: "Fill in the online form in about 2 minutes and your price appears on screen. No spam." },
            ].map(({ q, a }) => (
              <details key={q} className="group rounded-2xl border border-border bg-card shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between p-5 font-semibold text-primary">
                  {q}
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
                </summary>
                <p className="px-5 pb-5 text-sm text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-6 py-8 text-sm">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-center sm:text-left">
              © 2026 GoMovers Australia · Based in Gold Coast &amp; Brisbane ·{" "}
              <Link to="/privacy" className="underline underline-offset-2 hover:text-brand">Privacy Policy</Link>
            </span>
            <div className="flex items-center gap-4">
              <span>📞 0452 261 274 · Mon–Sat 7am–5pm · Sunday closed</span>
              <div className="flex items-center gap-3">
                <a
                  href="https://www.instagram.com/gomoversremoval/?hl=en"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GoMovers on Instagram"
                  className="text-primary-foreground/70 transition hover:text-brand"
                >
                  <Instagram className="h-5 w-5" />
                </a>
                <a
                  href="https://www.facebook.com/gomoversremovalservices"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GoMovers on Facebook"
                  className="text-primary-foreground/70 transition hover:text-brand"
                >
                  <Facebook className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
