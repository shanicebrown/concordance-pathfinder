import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { fetchIndeed, fetchHonestJobs } from "./jobs.server";

export const searchJobs = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        query: z.string().max(120).default(""),
        location: z.string().max(120).default(""),
        limit: z.number().int().default(25),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const limit = Math.max(1, Math.min(50, data.limit));
    const [indeed, honest] = await Promise.all([
      fetchIndeed(data.query.trim(), data.location.trim(), limit),
      fetchHonestJobs(data.query.trim(), data.location.trim(), limit),
    ]);
    return { sources: [honest, indeed] };
  });
