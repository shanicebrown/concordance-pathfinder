import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { FieldSummary, Occupation } from "@/server/occupations/types";

const DEFAULT_LOCATION = "St. Louis, MO";

/** Every Concordance career field with the roles inside it. */
export const listCareerFields = createServerFn({ method: "GET" }).handler(async (): Promise<FieldSummary[]> => {
  const { activeProvider } = await import("@/server/occupations/index");
  return activeProvider.listFields();
});

/** Keyword search across Concordance's own curriculum. Never leaves the app. */
export const searchOccupations = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        query: z.string().max(120).default(""),
        location: z.string().max(120).default(DEFAULT_LOCATION),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<Occupation[]> => {
    const { activeProvider } = await import("@/server/occupations/index");
    return activeProvider.search(data.query, data.location || DEFAULT_LOCATION);
  });

/** One occupation in full. */
export const getOccupation = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        role: z.string().min(1).max(120),
        location: z.string().max(120).default(DEFAULT_LOCATION),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<Occupation | null> => {
    const { activeProvider } = await import("@/server/occupations/index");
    return activeProvider.get(data.role, data.location || DEFAULT_LOCATION);
  });
