import React from "react";
import { Link } from "react-router-dom";

export default function BrandLogo({
  to = "/",
  variant = "light",
  compact = false,
  subtitle = "SKCT AI Assistant",
}) {
  const isDarkBg = variant === "dark";

  const content = (
    <div className="flex items-center gap-3 min-w-0">
      <img
        src="/skct/skct-emblem.png"
        alt="Sri Krishna College of Technology official emblem"
        className={`shrink-0 rounded-full object-contain bg-white p-0.5 shadow-sm ring-1 ${
          isDarkBg ? "ring-white/25" : "ring-slate-200"
        } ${compact ? "h-9 w-9" : "h-10 w-10 sm:h-11 sm:w-11"}`}
      />
      <div className="min-w-0 leading-tight">
        <div
          className={`truncate font-bold tracking-tight ${
            compact ? "text-sm" : "text-sm sm:text-[15px]"
          } ${isDarkBg ? "text-white" : "text-skct-navy"}`}
        >
          Sri Krishna College of Technology
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full ${
              isDarkBg ? "bg-skct-crimson" : "bg-skct-crimson"
            }`}
            aria-hidden="true"
          />
          <span
            className={`truncate text-xs font-semibold ${
              isDarkBg ? "text-blue-200" : "text-skct-primary"
            }`}
          >
            {subtitle}
          </span>
        </div>
      </div>
    </div>
  );

  if (!to) return content;

  return (
    <Link
      to={to}
      className="inline-flex max-w-full min-w-0 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-skct-primary rounded-lg"
      aria-label="SKCT AI Assistant Home"
    >
      {content}
    </Link>
  );
}
