import { createFileRoute, redirect } from "@tanstack/react-router";

/** Retired tab. Cover letters are now generated from the finished resume. */
export const Route = createFileRoute("/cover-letter")({
  beforeLoad: () => {
    throw redirect({ to: "/resume" });
  },
});
