import React from "react";

interface RestroCashLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function RestroCashLogo({
  variant = "dark",
  size = "md",
  showTagline = false,
}: RestroCashLogoProps) {
  const iconDim = size === "sm" ? 30 : size === "lg" ? 42 : 34;
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";
  const textColor = variant === "light" ? "text-white" : "text-[#1F171A]";
  const subColor = variant === "light" ? "text-[#E89D7C]" : "text-[#6B5E62]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 rounded-xl shadow-sm"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="11"
          fill={variant === "light" ? "#E89D7C" : "#4A1525"}
        />
        {/* Serving cloche dome & skyline silhouette */}
        <path
          d="M9 21C9 14.9249 13.9249 10 20 10C26.0751 10 31 14.9249 31 21H9Z"
          fill={variant === "light" ? "#4A1525" : "#E89D7C"}
          fillOpacity={variant === "light" ? "0.22" : "0.28"}
        />
        <circle
          cx="20"
          cy="8.5"
          r="1.8"
          fill={variant === "light" ? "#4A1525" : "#E89D7C"}
        />
        {/* Stylized R */}
        <path
          d="M14.5 29V15.5H20.8C23.5 15.5 25.3 17 25.3 19.6C25.3 21.6 24 23 22 23.5L25.8 29H22.3L18.9 23.9H17.5V29H14.5ZM17.5 21.3H20.4C21.6 21.3 22.3 20.6 22.3 19.6C22.3 18.6 21.6 18 20.4 18H17.5V21.3Z"
          fill={variant === "light" ? "#380E1B" : "#FCF7F5"}
        />
        {/* Bottom tray line */}
        <rect
          x="8.5"
          y="31"
          width="23"
          height="2.2"
          rx="1.1"
          fill={variant === "light" ? "#4A1525" : "#E89D7C"}
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${textSize} ${textColor}`}
        >
          Restro<span className={variant === "light" ? "text-[#E89D7C]" : "text-[#4A1525]"}>cash</span>
        </span>
        {showTagline && (
          <span className={`text-[10px] font-semibold tracking-[0.16em] uppercase mt-0.5 ${subColor}`}>
            Eat · Stay · Shop
          </span>
        )}
      </span>
    </span>
  );
}
