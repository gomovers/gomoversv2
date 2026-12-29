import { createFileRoute } from "@tanstack/react-router";
import text from "@/content/llms.txt?raw";
import { num, rating, total } from "@/lib/reviews";
import { loadReviews } from "@/server/loadReviews";

/** Same file as before, with the review totals the pages show. */
export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        const r = await loadReviews();
        const values: Record<string, string> = {
          rating: rating(r),
          airtasker_rating: r.airtasker.rating.toFixed(1),
          airtasker: num(r.airtasker.count),
          google_rating: r.google.rating.toFixed(1),
          google: num(r.google.count),
          total: num(total(r)),
        };
        return new Response(
          text.replace(/\{\{(\w+)\}\}/g, (_, k: string) => values[k] ?? ""),
          { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } },
        );
      },
    },
  },
});
