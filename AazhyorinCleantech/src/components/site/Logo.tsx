import { Link } from "@tanstack/react-router";

export function Logo({ light = false }: { light?: boolean }) {
  const titleColor = light ? "text-white" : "text-[color:var(--primary-dark)]";
  const subTitleColor = light ? "text-white/90" : "text-[color:var(--primary)]";
  const taglineColor = light ? "text-white/70" : "text-muted-foreground";

  const outerStroke = light ? "stroke-white" : "stroke-[color:var(--primary-dark)]";
  const innerFill = light ? "fill-white/30" : "fill-[color:var(--accent)]";
  const innerStroke = light ? "stroke-white" : "stroke-[color:var(--primary)]";

  return (
    <Link to="/" className="flex items-center gap-2.5 shrink-0">
      <svg
        viewBox="0 0 24 24"
        className="h-11 w-11 shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer leaf/triangle path */}
        <path
          d="M12 2.5L20.5 14C22 16.5 20.5 20 17.5 20H6.5C3.5 20 2 16.5 3.5 14L12 2.5Z"
          className={outerStroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Inner flame/leaf shape */}
        <path
          d="M12 7C12 7 9.5 11.5 9.5 13.8C9.5 15.2 10.6 16.5 12 16.5C13.4 16.5 14.5 15.2 14.5 13.8C14.5 11.5 12 7 12 7Z"
          className={`${innerFill} ${innerStroke}`}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      <span className="leading-none">
        <span className={`block font-display font-extrabold tracking-tight text-lg ${titleColor}`}>
          AAZHYORIN
        </span>
        <span
          className={`block font-display font-semibold tracking-[0.2em] text-[10px] ${subTitleColor}`}
        >
          CLEANTECH
        </span>
        <span className={`block text-[9px] mt-0.5 ${taglineColor}`}>
          Turning Waste Into Sustainable Energy
        </span>
      </span>
    </Link>
  );
}
