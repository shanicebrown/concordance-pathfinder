import type { OccupationProvider } from "./types";

/** Public wage lookup on CareerOneStop — no API key needed, opens in a new tab. */
export function careerOneStopWageUrl(role: string, location: string): string {
  const q = new URLSearchParams({ keyword: role, location, searchtype: "keyword" });
  return `https://www.careeronestop.org/Toolkit/Wages/find-salary.aspx?${q.toString()}`;
}

/**
 * CareerOneStop data provider — not yet enabled.
 *
 * API access has been requested. When the credentials arrive, implement
 * listFields/search/get here against the CareerOneStop occupation and wage
 * endpoints and point `activeProvider` in ./index.ts at this provider. Wages
 * then render in the app instead of linking out; no UI change is required.
 */
export const careerOneStopProvider: OccupationProvider = {
  name: "careeronestop",
  isConfigured() {
    return Boolean(process.env["CAREERONESTOP_USER_ID"] && process.env["CAREERONESTOP_API_TOKEN"]);
  },
  listFields() {
    throw new Error("CareerOneStop provider is not enabled.");
  },
  search() {
    throw new Error("CareerOneStop provider is not enabled.");
  },
  get() {
    throw new Error("CareerOneStop provider is not enabled.");
  },
};
