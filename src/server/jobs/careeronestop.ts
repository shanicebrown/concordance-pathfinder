import type { JobProvider } from "./types";

/**
 * CareerOneStop adapter — STUB.
 *
 * To implement: request a CareerOneStop API token, set CAREERONESTOP_USER_ID
 * and CAREERONESTOP_API_TOKEN, then fill in `search` so it returns the same
 * normalized JobPosting shape. Nothing else in the app changes.
 */
export const careerOneStopProvider: JobProvider = {
  name: "careeronestop",
  isConfigured() {
    return false;
  },
  async search() {
    throw new Error("CareerOneStop provider is not implemented yet.");
  },
};
