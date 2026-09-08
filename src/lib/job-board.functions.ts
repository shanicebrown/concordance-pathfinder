import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { JobSearchResult } from "@/server/jobs/types";

/**
 * The only client-facing entry point for job search. Only the search term and
 * location ever leave the browser — no participant information is sent to the
 * provider.
 */
export const searchJobBoard = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        query: z.string().max(120).default(""),
        location: z.string().max(120).default(""),
        limit: z.number().int().min(1).max(50).default(20),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<JobSearchResult> => {
    const { searchJobsCached } = await import("@/server/jobs/index");
    return searchJobsCached({
      query: data.query.trim(),
      location: data.location.trim(),
      limit: data.limit,
    });
  });
