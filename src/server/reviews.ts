import { createServerFn } from "@tanstack/react-start";
import { loadReviews } from "@/server/loadReviews";

export const getReviews = createServerFn({ method: "GET" }).handler(() => loadReviews());
