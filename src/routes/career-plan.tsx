import { createFileRoute, redirect } from "@tanstack/react-router";

/** Retired name. "Career Plan" and "Action Plan" were the same artifact — one name now. */
export const Route = createFileRoute("/career-plan")({
  beforeLoad: () => {
    throw redirect({ to: "/action-plan" });
  },
});
