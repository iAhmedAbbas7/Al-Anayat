import { ArrowRight, ArrowUpRight } from "lucide-react";

const NUDGES = {
  button: {
    out: "group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5",
    forward: "group-hover/button:translate-x-0.5",
  },
  link: {
    out: "group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
    forward: "group-hover:translate-x-0.5",
  },
} as const;

export function LinkArrow({
  direction,
  group = "button",
}: {
  direction: keyof (typeof NUDGES)["button"];
  group?: keyof typeof NUDGES;
}) {
  const className = `size-4 transition-transform duration-300 ${NUDGES[group][direction]}`;
  return direction === "out" ? (
    <ArrowUpRight aria-hidden className={className} />
  ) : (
    <ArrowRight aria-hidden className={className} />
  );
}
