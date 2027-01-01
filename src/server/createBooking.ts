import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { estimateFor, money } from "@/data/pricing";
import { addDays, todayQld } from "@/lib/dates";
import { suburbOf, SUBURB_ERROR } from "@/lib/address";
import { auMobile, MOBILE_ERROR } from "@/lib/phone";
import { startBooking } from "@/server/bookingEngine";

const schema = z.object({
  service: z.string().min(1),
  origin: z.string().min(1).max(200),
  destination: z.string().min(1).max(200),
  size: z.string().min(1),
  preferred_date: z.string().min(1),
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1),
  // The chat does not insist on an email; the booking page asks for it before paying.
  email: z.string().email("Valid email required").or(z.literal("")),
  from: z.enum(["form", "chat"]).default("form"),
});

export type BookingInput = z.input<typeof schema>;

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data }) => {
    if (data.from === "form" && !data.email) throw new Error("Valid email required");
    const phone = auMobile(data.phone);
    if (!phone) throw new Error(MOBILE_ERROR);
    // Only the suburb goes to origin/destination: prices, SMS and other customers' booking
    // pages read those. The full address goes to notes, for the office.
    const origin = suburbOf(data.origin);
    const destination = suburbOf(data.destination);
    if (!origin || !destination) throw new Error(SUBURB_ERROR);
    const full = origin !== data.origin.trim() || destination !== data.destination.trim();
    const notes = [
      ...(data.from === "chat" ? ["From the website chat"] : []),
      ...(full ? [`Pick-up: ${data.origin.trim()}`, `Drop-off: ${data.destination.trim()}`] : []),
    ].join("\n");
    const supabaseUrl = env.SUPABASE_URL ?? process.env.SUPABASE_URL;
    const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
    const resendKey = env.RESEND_API_KEY ?? process.env.RESEND_API_KEY;
    const notifyEmail = env.NOTIFY_EMAIL ?? process.env.NOTIFY_EMAIL;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Server configuration error. Please try again later.");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // The website key may add leads but never read them back, so the id is made here.
    const lead = { id: crypto.randomUUID() };
    const { error: dbError } = await supabase.from("bookings").insert([{
      id: lead.id,
      service: data.service,
      origin,
      destination,
      ...(notes ? { notes } : {}),
      size: data.size,
      preferred_date: data.preferred_date,
      name: data.name,
      phone,
      email: data.email || null,
    }]);

    if (dbError) console.log("lead not saved", dbError.code, dbError.message);
    if (dbError) throw new Error("Could not save your booking. Please try again.");

    const estimate = estimateFor({ ...data, origin, destination });

    if (resendKey && notifyEmail) {
      const rows = [
        ["Service", data.service],
        ["Came from", data.from === "chat" ? "Website chat" : "Quote form"],
        ["Name", data.name],
        ["Email", data.email || "-"],
        ["Phone", phone],
        ["Pick-up", data.origin],
        ["Drop-off", data.destination],
        ["Move size", data.size],
        ["Preferred date", data.preferred_date],
        ["Price shown", estimate.trucks.length ? `${estimate.trucks.map((t) => t.name).join(" and ")}, minimum ${estimate.minHours} hours` : "Custom quote"],
        ["Call-out shown", estimate.callOut === null ? "To be confirmed" : `${money(estimate.callOut)} + GST`],
      ]
        .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;font-weight:600">${k}</td><td>${v}</td></tr>`)
        .join("");

      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "GoMovers <noreply@gomovers.com.au>",
          to: notifyEmail,
          subject: `New booking request — ${data.service}`,
          html: `<h2>New GoMovers Booking</h2><table>${rows}</table>`,
        }),
      });
    }

    // Same rules as the booking engine: homes up to 3 bedrooms, known suburbs, next 60 days.
    // Everything else is quoted by a person. A failure here never loses the lead.
    let book: { token: string; deposit: number } | null = null;
    if (
      estimate.hourly &&
      estimate.callOut !== null &&
      !/^([4-9]|\d{2})/.test(data.size) &&
      data.preferred_date <= addDays(todayQld(), 60)
    ) {
      book = await startBooking(lead.id, full ? data.origin : "", full ? data.destination : "");
    }

    return { ok: true as const, estimate, book };
  });
