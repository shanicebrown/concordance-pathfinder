import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/prompt-builder")({
  component: () => <Navigate to="/prompt-library" />,
});
