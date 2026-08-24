import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/job-match")({
  beforeLoad: () => {
    throw redirect({ to: "/resume" });
  },
});
