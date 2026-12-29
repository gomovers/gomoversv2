import { DateField } from "@/components/DateField";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { CalendarCheck, Clock, Phone, ShieldCheck } from "lucide-react";
import logoFinal from "@/assets/logo_final.png";
import {
  onlineBooking,
  type BookingReply,
  type BookingView,
  type TruckId,
  type Why,
} from "@/server/onlineBooking";
import { auMobile, checkMobile, MOBILE_ERROR } from "@/lib/phone";

// Private page: each customer gets their own link by SMS. Prices are shown here because the
// customer has already sent the quote form.
export const Route = createFileRoute("/book/$token")({
  validateSearch: (s: Record<string, unknown>): { paid?: number } => (s.paid ? { paid: 1 } : {}),
  loader: ({ params }): Promise<BookingReply> =>
    onlineBooking({ data: { action: "view", token: params.token } }),
  head: () => ({
    meta: [
      { title: "Book your move | GoMovers" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: BookPage,
});

const money = (n: number) => `$${n % 1 === 0 ? n : n.toFixed(2)}`;
const dayText = (d: string, long = false) =>
  new Intl.DateTimeFormat("en-AU", {
    weekday: long ? "long" : "short",
    day: "numeric",
    month: long ? "long" : "short",
    timeZone: "UTC",
  }).format(new Date(`${d}T00:00:00Z`));
const timeText = (t: string) => {
  const h = Number(t.slice(0, 2));
  const m = t.slice(3, 5);
  return `${h % 12 || 12}${m === "00" ? "" : `:${m}`} ${h < 12 ? "am" : "pm"}`;
};
const ERRORS: Record<string, string> = {
  taken: "Sorry, that time was just taken. Please pick another one.",
  address: "Please write both full addresses, with street and number.",
  phone: MOBILE_ERROR,
  email: "Please enter a valid email, so we can send your confirmation.",
  terms: "Please accept the deposit conditions to continue.",
  choose: "Please choose a truck, a day and a start time.",
  payment: "The payment page did not open. Nothing was charged. Please try again.",
};
const WHY: Record<Why, string> = {
  booked: "Booked for another move",
  truck: "This truck is booked for another move",
  off: "Our crews are off",
  trip: "Not enough time for this trip",
};
const errorText = (e: string) =>
  ERRORS[e] ?? "Something went wrong and nothing was charged. Please try again or call us.";

const input =
  "w-full rounded-xl border border-input bg-background px-4 py-3 text-base text-foreground outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-ring user-invalid:border-destructive";
const choice =
  "relative flex cursor-pointer rounded-xl border-2 border-border bg-card p-4 transition-colors hover:border-brand has-checked:border-brand has-checked:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:cursor-not-allowed has-disabled:border-dashed has-disabled:bg-muted has-disabled:hover:border-border";
const button =
  "inline-flex w-full items-center justify-center rounded-xl bg-primary px-5 py-4 text-base font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60";

function BookPage() {
  const reply = Route.useLoaderData();
  const v = reply.view;
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-5 py-3">
          <img src={logoFinal} alt="GoMovers" className="h-12 w-auto" />
          <a href="tel:0452261274" className="flex items-center gap-2 text-sm font-semibold">
            <Phone className="h-4 w-4" aria-hidden /> 0452 261 274
          </a>
        </div>
      </header>
      {v?.test && (
        <p className="bg-chart-4 px-5 py-2 text-center text-sm font-semibold text-primary">
          Test page. No real payment and no real booking.
        </p>
      )}
      <main className="mx-auto max-w-2xl px-5 pb-28 pt-8">
        {!v ? (
          <Message
            title={
              reply.error === "link" ? "This link is not valid" : "We could not load your booking"
            }
          >
            Call or text us on 0452 261 274 and we will sort it out.
          </Message>
        ) : (
          <Content v={v} />
        )}
      </main>
    </div>
  );
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <h1 className="text-2xl font-extrabold text-primary">{title}</h1>
      <div className="mt-3 leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function Content({ v }: { v: BookingView }) {
  const { paid } = Route.useSearch();
  if (v.status === "paid" && v.booking) return <Confirmed v={v} />;
  if (v.status === "conflict")
    return (
      <Message title="We got your payment, but need to talk to you">
        That time was taken while you were paying. We will call you to pick another time, or refund
        your {money(v.deposit)} in full. You can also call us on 0452 261 274.
      </Message>
    );
  if (v.status === "cancelled")
    return (
      <Message title="This booking was cancelled">Call us on 0452 261 274 to book again.</Message>
    );
  if (v.status === "quote" || !v.offer)
    return (
      <Message title={`Hi ${v.first || "there"}, we will quote this one for you`}>
        Your move needs a quick look by our team before we lock in a time. Call or text us on 0452
        261 274.
      </Message>
    );
  if (paid) return <Waiting />;
  return <Booking v={v} />;
}

function Confirmed({ v }: { v: BookingView }) {
  const b = v.booking!;
  const truck = v.offer?.trucks.find((t) => t.id === b.truck);
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <CalendarCheck className="h-10 w-10 text-brand" aria-hidden />
      <h1 className="mt-3 text-2xl font-extrabold text-primary">
        You're booked{v.first ? `, ${v.first}` : ""}
      </h1>
      <p className="mt-3 text-lg font-bold text-primary">
        {dayText(b.date, true)} at {timeText(b.start)}
      </p>
      <p className="text-sm text-muted-foreground">Queensland time</p>
      <ul className="mt-4 flex flex-col gap-2 leading-relaxed text-foreground">
        <li>{truck?.name} with two movers.</li>
        <li>Your {money(v.deposit)} deposit is paid. It comes off your final bill.</li>
        <li>
          Need to change something? Email{" "}
          <a
            href="mailto:contact@gomovers.com.au?subject=Change%20my%20booking"
            className="font-semibold underline underline-offset-4"
          >
            contact@gomovers.com.au
          </a>
          .
        </li>
      </ul>
    </section>
  );
}

/** Back from the payment page: the booking is confirmed by Stripe's message, not by this page. */
function Waiting() {
  const router = useRouter();
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (tries >= 15) return;
    const t = setTimeout(() => {
      void router.invalidate().finally(() => setTries((n) => n + 1));
    }, 2000);
    return () => clearTimeout(t);
  }, [tries, router]);
  return (
    <Message
      title={tries < 15 ? "Confirming your payment" : "Your payment is taking longer than usual"}
    >
      <p role="status">
        {tries < 15
          ? "This takes a few seconds. Please keep this page open."
          : "Please do not pay again. Call or text us on 0452 261 274 and we will check it."}
      </p>
    </Message>
  );
}

function Booking({ v }: { v: BookingView }) {
  const router = useRouter();
  const { token } = Route.useParams();
  const days = v.days ?? [];
  const wished = v.preferred ? days.find((d) => d.date === v.preferred) : undefined;
  const [truck, setTruck] = useState<TruckId>(v.held?.truck ?? "small");
  const [date, setDate] = useState(v.held?.date ?? v.approved?.date ?? wished?.date ?? "");
  const isHoliday = !!v.holidayOffer && !!v.holidays?.includes(date);
  const offer = isHoliday ? v.holidayOffer! : v.offer!;
  const [start, setStart] = useState(v.held?.start ?? v.approved?.start ?? "");
  const [all, setAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const errorBox = useRef<HTMLParagraphElement>(null);

  const ok = v.approved;
  const isApproved = !!ok && ok.date === date && ok.start === start;
  const day = days.find((d) => d.date === date);
  // The customer's own hold is not "taken" for them.
  const times = [
    ...new Set([
      ...(day?.[truck] ?? []),
      ...(ok && ok.date === date && ok[truck] ? [ok.start] : []),
    ]),
  ].sort();
  // Taken times stay on the page with the reason, so a missing one does not look like a fault.
  const slots = [...new Set([...(v.slots ?? []), ...times])].sort();
  const near = v.preferred ?? "";
  const nearFull = v.full?.find((d) => d.date === near);
  const shown = all
    ? days
    : [...days]
        .sort((a, b) =>
          near
            ? Math.abs(Date.parse(a.date) - Date.parse(near)) -
              Math.abs(Date.parse(b.date) - Date.parse(near))
            : 0,
        )
        .slice(0, 6)
        .concat(day ? [day] : [])
        .filter((d, i, list) => list.findIndex((x) => x.date === d.date) === i)
        .sort((a, b) => a.date.localeCompare(b.date));
  // Full days between the ones on screen, and always the day they asked for.
  const full = (v.full ?? []).filter(
    (d) =>
      d.date === near ||
      (shown.length > 0 && d.date > shown[0].date && d.date < shown[shown.length - 1].date),
  );
  const cards = [
    ...shown.map((d) => ({ ...d, closed: undefined as Why | undefined })),
    ...full.map((d) => ({ date: d.date, small: [], big: [], why: undefined, closed: d.why })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const t = offer.trucks.find((x) => x.id === truck)!;

  const fail = async (code: string) => {
    setError(errorText(code));
    setBusy(false);
    requestAnimationFrame(() => errorBox.current?.focus());
    if (code === "taken") {
      setStart("");
      await router.invalidate();
    }
    if (code === "paid") await router.invalidate();
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const r = await onlineBooking({
        data: {
          action: "hold",
          token,
          truck,
          date,
          start,
          pickup: String(f.get("pickup") ?? ""),
          dropoff: String(f.get("dropoff") ?? ""),
          // Left empty = keep the mobile we already have.
          phone: f.get("phone") ? (auMobile(String(f.get("phone"))) ?? "invalid") : undefined,
          email: String(f.get("email") ?? "").trim() || undefined,
          access: String(f.get("access") ?? ""),
          items: String(f.get("items") ?? ""),
          terms: f.get("terms") === "on",
        },
      });
      if (r.url) window.location.assign(r.url);
      else await fail(r.error ?? "server");
    } catch {
      await fail("server");
    }
  };

  return (
    <>
      <h1 className="text-3xl font-extrabold leading-tight text-primary">
        {v.first ? `Hi ${v.first}, choose` : "Choose"} your moving time
      </h1>
      <p className="mt-2 text-muted-foreground">
        {v.origin} to {v.destination}, {v.size}. All times are Queensland time.
      </p>

      {v.held && <Held v={v} token={token} />}
      {v.asked && !v.approved && (
        <Notice>
          You asked for {dayText(v.asked.date)} at {timeText(v.asked.start)}. We will text you once
          we check it. You can still book one of the times below.
        </Notice>
      )}
      {ok && (
        <Notice>
          {ok.small || ok.big
            ? `Good news: ${dayText(ok.date)} at ${timeText(ok.start)} works for us. Pay the deposit below to lock it in.`
            : `Sorry, ${dayText(ok.date)} at ${timeText(ok.start)} has since been taken. Please choose another time.`}
        </Notice>
      )}
      {!!v.recent?.length && (
        <p className="mt-4 text-sm font-semibold text-muted-foreground">
          Someone in {v.recent[0].suburb} booked a move in the last 3 days.
        </p>
      )}

      <form onSubmit={submit} className="mt-8 flex flex-col gap-9">
        <fieldset>
          <legend className="text-lg font-bold text-primary">Truck</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {offer.trucks.map((x) => (
              <label key={x.id} className={choice}>
                <input
                  type="radio"
                  name="truck"
                  className="sr-only"
                  checked={truck === x.id}
                  onChange={() => {
                    setTruck(x.id);
                    if (day && !day[x.id].includes(start)) setStart("");
                    if (day && !day[x.id].length) setDate("");
                  }}
                />
                <span>
                  <span className="block font-bold text-primary">{x.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {x.volume} m³, two movers
                  </span>
                  <span className="mt-2 block text-xl font-extrabold tabular-nums text-primary">
                    {money(x.net)}
                    <span className="text-sm font-semibold"> per hour + GST</span>
                  </span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Minimum {offer.minHours} hours plus a {money(offer.callOutNet)} call-out, so from{" "}
            <strong className="text-primary">{money(t.minNet)} + GST</strong> in total.
          </p>
          {isHoliday && (
            <p className="mt-1 text-sm font-semibold text-primary">
              {dayText(date)} is a public holiday: the hourly rate above includes the extra{" "}
              {v.holidayPct}%.
            </p>
          )}
        </fieldset>

        <fieldset>
          <legend className="text-lg font-bold text-primary">Day</legend>
          {near && !wished && ok?.date !== near && (
            <p className="mt-1 text-sm text-muted-foreground">
              {v.holidays?.includes(near)
                ? `${dayText(near)} is a public holiday: our team has to confirm it and the hourly rate is ${v.holidayPct}% more.`
                : nearFull?.why === "booked"
                  ? `${dayText(near)} is fully booked with other moves.`
                  : `${dayText(near)} is not open for online booking.`}{" "}
              Ask us for it under “Need another time?” below, or pick one of the closest days.
            </p>
          )}
          {wished && truck === "big" && !wished.big.length && (
            <p className="mt-1 text-sm text-muted-foreground">
              The 8.2 ton truck is not free on {dayText(wished.date)}. Pick one of the days below.
            </p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {cards.map((d) => {
              const n = (d[truck] as string[]).length;
              return (
                <label key={d.date} className={choice}>
                  <input
                    type="radio"
                    name="day"
                    required
                    className="sr-only"
                    checked={date === d.date}
                    disabled={!n}
                    onChange={() => {
                      setDate(d.date);
                      if (!(d[truck] as string[]).includes(start)) setStart("");
                    }}
                  />
                  <span>
                    <span className="block font-bold text-primary">{dayText(d.date)}</span>
                    <span
                      className={
                        n === 1
                          ? "block text-sm font-semibold text-destructive"
                          : "block text-sm text-muted-foreground"
                      }
                    >
                      {d.closed
                        ? d.closed === "booked"
                          ? "Fully booked"
                          : WHY[d.closed]
                        : n === 0
                          ? Object.values(d.why?.[truck] ?? {}).includes("truck")
                            ? "Truck booked"
                            : "Fully booked"
                          : n === 1
                            ? "Only 1 time left"
                            : `${n} times`}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {!all && shown.length < days.length && (
            <button
              type="button"
              onClick={() => setAll(true)}
              className="mt-3 rounded-lg px-1 py-2 text-sm font-bold text-primary underline underline-offset-4"
            >
              Show all {days.length} days
            </button>
          )}
        </fieldset>

        {date && (
          <fieldset>
            <legend className="text-lg font-bold text-primary">
              Start time on {dayText(date, true)}
            </legend>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {slots.map((s) => (
                <label key={s} className={`${choice} items-center justify-center text-center`}>
                  <input
                    type="radio"
                    name="start"
                    required
                    className="sr-only"
                    checked={start === s}
                    disabled={!times.includes(s)}
                    onChange={() => setStart(s)}
                  />
                  {times.includes(s) ? (
                    <span className="font-bold tabular-nums text-primary">{timeText(s)}</span>
                  ) : (
                    <span className="text-muted-foreground">
                      <span className="block font-bold tabular-nums line-through">
                        {timeText(s)}
                      </span>
                      <span className="block text-xs leading-snug">
                        {WHY[day?.why?.[truck]?.[s] ?? "booked"]}
                      </span>
                    </span>
                  )}
                </label>
              ))}
            </div>
            {!!v.slots?.length && v.slots.every((s) => s < "12:00") && (
              <p className="mt-3 text-sm text-muted-foreground">
                Moves this size start in the morning, so we can finish the same day.
              </p>
            )}
          </fieldset>
        )}

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 text-lg font-bold text-primary">Your move</legend>
          <Field
            id="phone"
            label={v.phoneEnd ? "Use a different mobile (optional)" : "Your mobile"}
          >
            <input
              id="phone"
              name="phone"
              type="tel"
              required={!v.phoneEnd}
              maxLength={30}
              autoComplete="tel"
              enterKeyHint="next"
              placeholder="04xx xxx xxx"
              aria-describedby="phone-note"
              onChange={checkMobile}
              className={input}
            />
            <p id="phone-note" className="text-sm text-muted-foreground">
              {v.phoneEnd
                ? `We text your confirmation to your mobile ending in ${v.phoneEnd}.`
                : "We text your confirmation here."}
            </p>
          </Field>
          <Field id="email" label={v.mailHint ? "Use a different email (optional)" : "Your email"}>
            <input
              id="email"
              name="email"
              type="email"
              required={!v.mailHint}
              maxLength={200}
              autoComplete="email"
              enterKeyHint="next"
              placeholder="you@example.com"
              aria-describedby="email-note"
              className={input}
            />
            <p id="email-note" className="text-sm text-muted-foreground">
              {v.mailHint
                ? `We email your confirmation to ${v.mailHint}, and a reminder the day before.`
                : "We email your confirmation here, and a reminder the day before."}
            </p>
          </Field>
          <Field id="pickup" label="Pick-up address">
            <input
              id="pickup"
              name="pickup"
              required
              minLength={6}
              maxLength={200}
              autoComplete="section-from street-address"
              enterKeyHint="next"
              defaultValue={v.details?.pickup}
              className={input}
            />
          </Field>
          <Field id="dropoff" label="Drop-off address">
            <input
              id="dropoff"
              name="dropoff"
              required
              minLength={6}
              maxLength={200}
              autoComplete="section-to street-address"
              enterKeyHint="next"
              defaultValue={v.details?.dropoff}
              className={input}
            />
          </Field>
          <Field id="access" label="Stairs, lifts or parking (optional)">
            <input
              id="access"
              name="access"
              maxLength={500}
              autoComplete="off"
              defaultValue={v.details?.access}
              className={input}
            />
          </Field>
          <Field id="items" label="Big or heavy items (optional)">
            <textarea
              id="items"
              name="items"
              rows={3}
              maxLength={1500}
              autoComplete="off"
              defaultValue={v.details?.items}
              className={input}
            />
          </Field>
        </fieldset>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
            <ShieldCheck className="h-5 w-5 text-brand" aria-hidden /> {money(v.deposit)} deposit
          </h2>
          <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-foreground">
            <li>It comes off your final bill.</li>
            <li>Cancel more than 48 hours before and you get it back in full.</li>
            <li>Cancel later than that and the deposit is kept.</li>
            <li>
              You can change the date once for free, if the new date is available. Email{" "}
              contact@gomovers.com.au.
            </li>
          </ul>
          <label className="mt-4 flex items-start gap-3 text-sm font-semibold text-primary">
            <input
              type="checkbox"
              name="terms"
              required
              className="mt-0.5 h-5 w-5 shrink-0 accent-brand"
            />
            I agree to these deposit conditions
          </label>
          <p
            ref={errorBox}
            tabIndex={-1}
            role="alert"
            className={
              error
                ? "mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive outline-none"
                : "sr-only"
            }
          >
            {error}
          </p>
          <button type="submit" disabled={busy} className={`${button} mt-4`}>
            {busy ? "Holding your time…" : `Hold my time and pay ${money(v.deposit)}`}
          </button>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            {date && start
              ? `${dayText(date)} at ${timeText(start)}${isApproved ? " (approved)" : ""}. We hold it for 15 minutes while you pay.`
              : "We hold your time for 15 minutes while you pay."}
          </p>
        </div>
      </form>

      <AnotherTime v={v} token={token} />
    </>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-5 rounded-xl bg-accent px-4 py-3 font-semibold leading-relaxed text-primary">
      {children}
    </p>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-primary">
        {label}
      </label>
      {children}
    </div>
  );
}

function Held({ v, token }: { v: BookingView; token: string }) {
  const router = useRouter();
  const held = v.held!;
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () =>
      setLeft(Math.max(0, Math.round((Date.parse(held.until) - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [held.until]);
  useEffect(() => {
    if (left === 0) void router.invalidate();
  }, [left, router]);
  return (
    <div className="mt-5 rounded-xl bg-accent px-4 py-3 text-primary">
      <p className="flex flex-wrap items-center gap-x-2 font-semibold">
        <Clock className="h-5 w-5 text-brand" aria-hidden />
        We are holding {dayText(held.date)} at {timeText(held.start)} for you.
        {left !== null && (
          <span role="timer" className="font-extrabold tabular-nums">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")} left
          </span>
        )}
      </p>
      <button
        type="button"
        className="mt-1 py-1 text-sm font-bold underline underline-offset-4"
        onClick={async () => {
          await onlineBooking({ data: { action: "release", token } });
          await router.invalidate();
        }}
      >
        Let this time go
      </button>
    </div>
  );
}

function AnotherTime({ v, token }: { v: BookingView; token: string }) {
  const router = useRouter();
  const [day, setDay] = useState("");
  const [state, setState] = useState<"" | "busy" | "sent" | "error">("");
  return (
    <details className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <summary className="cursor-pointer font-bold text-primary">Need another time?</summary>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Tell us when suits you. We will check it and text you back. You only pay if we can do it.
      </p>
      <form
        className="mt-4 flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          setState("busy");
          try {
            const r = await onlineBooking({
              data: {
                action: "custom",
                token,
                date: String(f.get("ask-date")),
                start: String(f.get("ask-time")),
                message: String(f.get("ask-message") ?? ""),
              },
            });
            setState(r.error ? "error" : "sent");
            if (!r.error) await router.invalidate();
          } catch {
            setState("error");
          }
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="ask-date" label="Date">
            <DateField
              id="ask-date"
              name="ask-date"
              label="Date"
              value={day}
              onChange={setDay}
              maxDays={90}
              className={input}
            />
          </Field>
          <Field id="ask-time" label="Start time (Queensland)">
            <input id="ask-time" name="ask-time" type="time" required className={input} />
          </Field>
        </div>
        <p role="status" className="text-sm font-semibold text-primary empty:hidden">
          {v.holidays?.includes(day) &&
            v.holidayOffer &&
            `${dayText(day)} is a public holiday. The hourly rate is ${v.holidayPct}% more: ${v.holidayOffer.trucks.map((t) => `${money(t.net)} + GST for the ${t.name}`).join(", ")}.`}
        </p>
        <Field id="ask-message" label="Anything we should know (optional)">
          <input
            id="ask-message"
            name="ask-message"
            maxLength={500}
            autoComplete="off"
            className={input}
          />
        </Field>
        <button
          type="submit"
          disabled={state === "busy"}
          className="rounded-xl border-2 border-primary px-5 py-3 font-bold text-primary disabled:opacity-60"
        >
          Ask for this time
        </button>
        <p role="status" className="text-sm font-semibold text-primary">
          {state === "sent" && "Sent. We will text you soon."}
          {state === "error" && "That did not go through. Choose a date from tomorrow, or call us."}
        </p>
      </form>
    </details>
  );
}
