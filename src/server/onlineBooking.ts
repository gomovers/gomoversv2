import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";
import { z } from "zod";
import { suburbOf } from "@/lib/address";

const text = (max: number) => z.string().max(max).optional();
const schema = z.object({
  action: z.enum(["view", "hold", "custom", "release"]),
  token: z.string().max(64),
  truck: z.enum(["small", "big"]).optional(),
  date: text(10),
  start: text(5),
  pickup: text(200),
  dropoff: text(200),
  phone: text(30),
  email: text(200),
  access: text(500),
  items: text(1500),
  message: text(500),
  terms: z.boolean().optional(),
});

export type TruckId = "small" | "big";
type Slot = { date: string; start: string };
type Offer = {
  /** Net amounts: the page always says "+ GST". */
  callOutNet: number;
  minHours: number;
  trucks: { id: TruckId; name: string; volume: number; net: number; minNet: number }[];
};
export type BookingView = {
  test: boolean;
  first: string;
  origin: string;
  destination: string;
  size: string;
  preferred: string | null;
  /** Last 3 digits of the mobile that gets the confirmation: the link may be forwarded. Null = we need one. */
  phoneEnd?: string | null;
  /** Like s•••@example.com. Null = we need one. */
  mailHint?: string | null;
  deposit: number;
  status: "open" | "held" | "paid" | "custom" | "conflict" | "cancelled" | "quote";
  offer: Offer | null;
  /** Same move on a public holiday. */
  holidayOffer?: Offer | null;
  holidays?: string[];
  holidayPct?: number;
  booking?: (Slot & { truck: TruckId }) | null;
  days?: { date: string; small: string[]; big: string[] }[];
  held?: (Slot & { truck: TruckId; until: string }) | null;
  details?: { pickup?: string; dropoff?: string; access?: string; items?: string };
  approved?: (Slot & { small: boolean; big: boolean }) | null;
  asked?: Slot | null;
  recent?: { suburb: string; at: string }[];
};
export type BookingReply = { view?: BookingView; url?: string; error?: string };

function engineUrl(): string | null {
  const vars = env as unknown as Record<string, string | undefined>;
  const base = vars.SUPABASE_URL ?? process.env.SUPABASE_URL;
  // Only the host counts: the saved address may end in a slash or a path.
  return (
    vars.BOOKING_API_URL ??
    (base ? new URL("/functions/v1/online-booking", base.trim()).href : null)
  );
}

export type ClosedDays = { from: string; to: string; closed: string[]; holidays: string[] };

/** Days with no crew, for the date field. Null when we cannot tell. */
export const closedDays = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ size: text(40), origin: text(200), destination: text(200) }).parse(data),
  )
  .handler(async ({ data }): Promise<ClosedDays | null> => {
    const api = engineUrl();
    if (!api) return null;
    try {
      const r = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "closed",
          size: data.size,
          origin: suburbOf(data.origin ?? ""),
          destination: suburbOf(data.destination ?? ""),
        }),
        signal: AbortSignal.timeout(5000),
      });
      return r.ok ? ((await r.json()) as ClosedDays) : null;
    } catch (e) {
      console.log("closed days", String(e));
      return null;
    }
  });

/** The booking engine is a Supabase function; the browser only ever talks to this server. */
export const onlineBooking = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data }): Promise<BookingReply> => {
    const api = engineUrl();
    if (!api) return { error: "server" };
    try {
      const r = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = (await r.json()) as Record<string, unknown>;
      if (!r.ok) return { error: String(body.error ?? "server") };
      return data.action === "view"
        ? { view: body as unknown as BookingView }
        : { url: typeof body.url === "string" ? body.url : undefined };
    } catch (e) {
      console.log("booking engine", String(e));
      return { error: "server" };
    }
  });
