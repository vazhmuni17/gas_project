import type { SVGProps } from "react";

export function CylinderIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {/* Top handles / protective collar */}
      <path d="M8 6V3.5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1V6" />
      {/* Cylinder body */}
      <path d="M6 6.5h12v11a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4v-11z" />
      {/* Decorative center band */}
      <path d="M6 12h12" />
      {/* Valve/connector inside the collar */}
      <path d="M12 2.5v2" />
    </svg>
  );
}
