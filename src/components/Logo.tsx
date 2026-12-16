import { useId } from "react";
import type React from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  height?: string;
  className?: string;
  showText?: boolean;
}

const Logo: React.FC<LogoProps> = ({
  size = "md",
  height,
  className = "",
  showText = true,
}) => {
  const sizeClasses = {
    sm: "h-8",
    md: "h-11",
    lg: "h-14",
  };

  const containerHeight = height || undefined;
  const id = useId().replace(/:/g, "");

  return (
    <div
      className={`inline-flex items-center gap-3 select-none ${height ? "" : sizeClasses[size]} ${className}`}
      style={containerHeight ? { height: containerHeight } : undefined}
    >
      {/* Unique ids: several logos can be on one page, some of them hidden. */}
      <svg
        viewBox="0 0 200 210"
        aria-hidden="true"
        className="h-full w-auto block shrink-0 drop-shadow-[0_2px_10px_rgba(16,185,129,0.35)]"
      >
        <defs>
          <linearGradient id={`${id}m`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="#a7f3d0" />
            <stop offset="0.45" stopColor="#10b981" />
            <stop offset="1" stopColor="#047857" />
          </linearGradient>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="#0f5f46" />
            <stop offset="1" stopColor="#063a2b" />
          </linearGradient>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.08" />
          </linearGradient>
          <clipPath id={`${id}c`}>
            <path d="M20 70 L64 42 L64 204 L20 204Z M72 58 L128 142 L128 204 L72 120Z M136 42 L180 70 L180 204 L136 204Z M72 37 L100 19 L128 37 L128 128 L72 44Z M72 134 L119 204 L72 204Z" />
          </clipPath>
        </defs>
        <path d="M12 62 L100 6 L188 62" fill="none" stroke={`url(#${id}m)`} strokeWidth="7" />
        <path d="M72 37 L100 19 L128 37 L128 128 L72 44Z M72 134 L119 204 L72 204Z" fill={`url(#${id}s)`} />
        <path d="M20 70 L64 42 L64 204 L20 204Z M72 58 L128 142 L128 204 L72 120Z M136 42 L180 70 L180 204 L136 204Z" fill={`url(#${id}m)`} />
        <path clipPath={`url(#${id}c)`} d="M0 0 H200 V78 C150 102 70 112 0 134 Z" fill={`url(#${id}g)`} />
      </svg>
      {showText && (
        <div className="flex flex-col leading-none justify-center">
          <span
            className="font-bold tracking-tight text-white font-sans text-xl md:text-2xl"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            NeoScape
          </span>
          <span
            className="text-[10px] md:text-[11px] uppercase tracking-[0.22em] font-semibold text-emerald-400 mt-0.5"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            PROPERTIES
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
