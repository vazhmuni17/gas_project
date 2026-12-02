import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/book-cylinder")({
  beforeLoad: () => {
    throw redirect({
      to: "/ecofuel-cylinders",
      replace: true,
    });
  },
  component: () => null,
});
