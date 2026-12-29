import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { estimateFor, money } from "@/data/pricing";
import { addDays, todayQld } from "@/lib/dates";
import { suburbOf, SUBURB_ERROR } from "@/lib/address";
import { auMobile, MOBILE_ERROR } from "@/lib/phone";

const schema = z.object({
  service: z.string().min(1),
  origin: z.string().min(1).max(200),
  destination: z.string().min(1).max(200),
  size: z.string().min(1),
  preferred_date: z.string().min(1),
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1),
  email: z.string().email("Valid email required"),
});

export type BookingInput = z.infer<typeof schema>;

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data }) => {
    const phone = auMobile(data.phone);
    if (!phone) throw new Error(MOBILE_ERROR);
    // Only the suburb goes to origin/destination: prices, SMS and other customers' booking
    // pages read those. The full address goes to notes, for the office.
    const origin = suburbOf(data.origin);
    const destination = suburbOf(data.destination);
    if (!origin || !destination) throw new Error(SUBURB_ERROR);
    const full = origin !== data.origin.trim() || destination !== data.destination.trim();
    const supabaseUrl = env.SUPABASE_URL ?? process.env.SUPABASE_URL;
    const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
    const resendKey = env.RESEND_API_KEY ?? process.env.RESEND_API_KEY;
    const notifyEmail = env.NOTIFY_EMAIL ?? process.env.NOTIFY_EMAIL;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Server configuration error. Please try again later.");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: lead, error: dbError } = await supabase.from("bookings").insert([{
      service: data.service,
      origin,
      destination,
      ...(full ? { notes: `Pick-up: ${data.origin.trim()}\nDrop-off: ${data.destination.trim()}` } : {}),
      size: data.size,
      preferred_date: data.preferred_date,
      name: data.name,
      phone,
      email: data.email,
    }]).select("id").single();

    if (dbError) throw new Error("Could not save your booking. Please try again.");

    const estimate = estimateFor({ ...data, origin, destination });

    if (resendKey && notifyEmail) {
      const rows = [
        ["Service", data.service],
        ["Name", data.name],
        ["Email", data.email],
        ["Phone", phone],
        ["Pick-up", data.origin],
        ["Drop-off", data.destination],
        ["Move size", data.size],
        ["Preferred date", data.preferred_date],
        ["Price shown", estimate.hourly ? `Both trucks, minimum ${estimate.minHours} hours` : "Custom quote"],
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
      lead &&
      estimate.hourly &&
      estimate.callOut !== null &&
      !/^([4-9]|\d{2})/.test(data.size) &&
      data.preferred_date <= addDays(todayQld(), 60)
    ) {
      const { data: link, error } = await supabase
        .from("online_bookings")
        .insert([{
          lead_id: lead.id,
          details: full ? { pickup: data.origin.trim(), dropoff: data.destination.trim() } : {},
        }])
        .select("token,deposit_cents")
        .single();
      if (link) book = { token: link.token, deposit: link.deposit_cents / 100 };
      else console.log("booking link", error?.message);
    }

    return { ok: true as const, estimate, book };
  });
