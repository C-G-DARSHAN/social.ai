import React from "react";
import Link from "next/link";

export function BrandLogo({
  size = "md",
  href = "/",
  showBadge = false,
  badgeText = "AI Platform",
}: {
  size?: "sm" | "md" | "lg";
  href?: string;
  showBadge?: boolean;
  badgeText?: string;
}) {
  const iconSizes = {
    sm: "w-7 h-7",
    md: "w-9 h-9",
    lg: "w-11 h-11",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  const content = (
    <div className="flex items-center gap-2.5 font-bold tracking-tight select-none">
      <div
        className={`relative ${iconSizes[size]} rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-1 ring-white/20`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5 text-white"
        >
          {/* Central AI core with orbital broadcast nodes */}
          <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          <path d="M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
        </svg>
      </div>
      <div className="flex items-center gap-1.5">
        <span className={`${textSizes[size]} font-extrabold text-foreground`}>
          Social<span className="text-primary">.ai</span>
        </span>
        {showBadge && (
          <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
            {badgeText}
          </span>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-block transition-transform hover:scale-[1.02]">
        {content}
      </Link>
    );
  }

  return content;
}
