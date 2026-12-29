import { env } from "cloudflare:workers";

export function engineUrl(): string | null {
  const vars = env as unknown as Record<string, string | undefined>;
  const base = vars.SUPABASE_URL ?? process.env.SUPABASE_URL;
  // Only the host counts: the saved address may end in a slash or a path.
  return (
    vars.BOOKING_API_URL ??
    (base ? new URL("/functions/v1/online-booking", base.trim()).href : null)
  );
}

/** Private booking link for a lead just saved. Null = the office takes it from here. */
export async function startBooking(
  lead: string,
  pickup: string,
  dropoff: string,
): Promise<{ token: string; deposit: number } | null> {
  const api = engineUrl();
  if (!api) return null;
  try {
    const r = await fetch(api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start", lead, pickup: pickup.trim(), dropoff: dropoff.trim() }),
      signal: AbortSignal.timeout(8000),
    });
    const b = (await r.json()) as { token?: string; deposit?: number; error?: string };
    if (r.ok && b.token && b.deposit) return { token: b.token, deposit: b.deposit };
    console.log("booking link", r.status, b.error);
  } catch (e) {
    console.log("booking link", String(e));
  }
  return null;
}
