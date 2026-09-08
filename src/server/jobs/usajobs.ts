import type { JobProvider } from "./types";

/**
 * USAJOBS adapter — STUB.
 *
 * To implement: register for a USAJOBS API key, set USAJOBS_API_KEY and
 * USAJOBS_USER_AGENT (the registered email), then fill in `search` so it
 * returns the same normalized JobPosting shape.
 */
export const usaJobsProvider: JobProvider = {
  name: "usajobs",
  isConfigured() {
    return false;
  },
  async search() {
    throw new Error("USAJOBS provider is not implemented yet.");
  },
};
