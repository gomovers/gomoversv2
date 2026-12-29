import { callOutFee, RATE_LARGE, RATE_LOCAL } from "@/data/pricing";
import { suburbOf } from "@/lib/address";
import { createBooking } from "@/server/createBooking";

export type HomeSize = "studio" | "1 bed" | "2 bed" | "3 bed" | "4+" | "office" | "single item";

export interface ChatTranscriptTurn {
  role: "bot" | "user";
  text: string;
}

export interface ChatLeadPayload {
  full_name: string;
  phone: string;
  email?: string;
  origin_suburb: string;
  destination_suburb: string;
  move_date: string;
  home_size: HomeSize;
  notes?: string;
  consent: boolean;
  transcript: ChatTranscriptTurn[];
  page: string;
  company: string;
}

export interface ChatQuote {
  service: string;
  rate: number | null;
  unit: "hour" | "flat" | "custom";
  truck?: string;
}

export interface ChatLeadResponse {
  ok: boolean;
  in_service_area: boolean;
  disqualified_reason: string | null;
  quote: ChatQuote | null;
  whatsapp_url: string | null;
  /** Private booking link, when the move can be booked online. */
  book?: { token: string; deposit: number } | null;
}

const BOOKABLE: Partial<
  Record<HomeSize, { service: "local" | "large"; size: string; rate: number }>
> = {
  studio: { service: "local", size: "Studio", rate: RATE_LOCAL },
  "1 bed": { service: "local", size: "1 Bedroom", rate: RATE_LOCAL },
  "2 bed": { service: "local", size: "2 Bedrooms", rate: RATE_LOCAL },
  "3 bed": { service: "large", size: "3 Bedrooms", rate: RATE_LARGE },
};

/**
 * Home moves with nothing special to check are saved like the quote form, so the customer can
 * book straight away. Null = everything else (notes, offices, single items, unknown suburbs):
 * a person looks at it, as before. One lead is saved either way, never two.
 */
async function bookFromChat(p: ChatLeadPayload): Promise<ChatLeadResponse | null> {
  const home = BOOKABLE[p.home_size];
  const origin = suburbOf(p.origin_suburb);
  const destination = suburbOf(p.destination_suburb);
  if (!home || p.notes || p.company || callOutFee(origin, destination) === null) return null;
  const { book } = await createBooking({
    data: {
      service: home.service,
      size: home.size,
      origin: p.origin_suburb,
      destination: p.destination_suburb,
      preferred_date: p.move_date,
      name: p.full_name,
      phone: p.phone,
      email: p.email ?? "",
      from: "chat",
    },
  });
  const service = home.service === "large" ? "Larger Homes" : "Local Move";
  const text = `Hi GoMovers, I'm ${p.full_name}. Moving from ${origin} to ${destination} on ${p.move_date}. ${home.size}.`;
  return {
    ok: true,
    in_service_area: true,
    disqualified_reason: null,
    quote: { service, rate: home.rate, unit: "hour" },
    whatsapp_url: `https://wa.me/61452261274?text=${encodeURIComponent(text)}`,
    book,
  };
}

export async function submitChatLead(payload: ChatLeadPayload): Promise<ChatLeadResponse> {
  const booked = await bookFromChat(payload);
  if (booked) return booked;

  const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/web-chat-lead`;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        apikey: key,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "We couldn't reach our server. Check your connection and try again, or call us on 0452 261 274.",
    );
  }

  if (!res.ok) {
    if (res.status === 400) {
      throw new Error("Please double check your details and try again.");
    }
    throw new Error(
      "Something went wrong on our end. Please try again, or call us on 0452 261 274.",
    );
  }

  return res.json();
}
