import { useRouteContext } from "@tanstack/react-router";

export type Reviews = {
  airtasker: { rating: number; count: number };
  google: { rating: number; count: number };
};

/** Read on both profiles on 29 Dec 2026. Shown only when the weekly totals cannot be loaded. */
export const FALLBACK_REVIEWS: Reviews = {
  airtasker: { rating: 4.9, count: 1634 },
  google: { rating: 4.9, count: 74 },
};

const ok = (r: unknown): r is { rating: number; count: number } => {
  const x = r as { rating?: unknown; count?: unknown } | null;
  return (
    typeof x?.rating === "number" && x.rating >= 1 && x.rating <= 5 && Number.isInteger(x.count)
  );
};

/** Anything odd, or lower than the last number we know, falls back. */
export function parseReviews(raw: unknown): Reviews {
  const r = raw as Partial<Reviews> | null;
  const pick = (k: keyof Reviews) => {
    const v = r?.[k];
    return ok(v) && v.count >= FALLBACK_REVIEWS[k].count ? v : FALLBACK_REVIEWS[k];
  };
  return { airtasker: pick("airtasker"), google: pick("google") };
}

export const total = (r: Reviews) => r.airtasker.count + r.google.count;
/** Average of both platforms, weighted by number of reviews. */
export const rating = (r: Reviews) =>
  (
    (r.airtasker.rating * r.airtasker.count + r.google.rating * r.google.count) /
    total(r)
  ).toFixed(1);
export const num = (n: number) => n.toLocaleString("en-AU");
/** 1,708 -> "1,700+" */
export const roundedTotal = (r: Reviews) => `${num(Math.floor(total(r) / 100) * 100)}+`;

export const useReviews = (): Reviews =>
  useRouteContext({ from: "__root__", select: (c) => c.reviews }) ?? FALLBACK_REVIEWS;
