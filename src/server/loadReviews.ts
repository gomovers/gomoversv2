import { env } from "cloudflare:workers";
import { FALLBACK_REVIEWS, parseReviews, type Reviews } from "@/lib/reviews";

let saved: { at: number; value: Reviews } | null = null;

/** Weekly totals from the review-totals function. Never slows down or breaks a page. */
export async function loadReviews(): Promise<Reviews> {
  if (saved && Date.now() - saved.at < 3_600_000) return saved.value;
  const vars = env as unknown as Record<string, string | undefined>;
  const base = vars.SUPABASE_URL ?? process.env.SUPABASE_URL;
  let value = saved?.value ?? FALLBACK_REVIEWS;
  // After a failure, wait five minutes before asking again.
  let at = Date.now() - 3_300_000;
  try {
    const api =
      vars.REVIEWS_API_URL ??
      (base ? new URL("/functions/v1/review-totals", base.trim()).href : null);
    if (api) {
      const r = await fetch(api, { signal: AbortSignal.timeout(1500) });
      if (r.ok) {
        value = parseReviews(await r.json());
        at = Date.now();
      }
    }
  } catch {
    console.error("review totals not loaded");
  }
  saved = { at, value };
  return value;
}
