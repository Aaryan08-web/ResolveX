import { useId } from "react";
import { cn } from "@/lib/utilities/cn";

interface JanSetuIconProps {
  className?: string;
  size?: number;
}

export function JanSetuIcon({ className, size = 36 }: JanSetuIconProps) {
  const gradId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="6"
          y1="26"
          x2="34"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        className="fill-[#0B1F3A] dark:fill-[#0F1D30]"
      />
      <rect
        x="2.5"
        y="2.5"
        width="35"
        height="35"
        rx="9.5"
        className="stroke-transparent dark:stroke-[#1E3A5F]"
        strokeWidth="1"
      />
      <path
        d="M8.5 27C11.5 17 15.8 13 20 13C24.2 13 28.5 17 31.5 27"
        stroke={`url(#${gradId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M11 27H29"
        stroke="#E2E8F0"
        strokeOpacity="0.35"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle
        cx="9.5"
        cy="25.5"
        r="2.7"
        fill="#2563EB"
        stroke="#F8FAFC"
        strokeWidth="1.2"
      />
      <circle
        cx="30.5"
        cy="25.5"
        r="2.7"
        fill="#0D9488"
        stroke="#F8FAFC"
        strokeWidth="1.2"
      />
      <circle
        cx="20"
        cy="13"
        r="3.1"
        fill="#F59E0B"
        className="stroke-[#0B1F3A] dark:stroke-[#0F1D30]"
        strokeWidth="1.3"
      />
    </svg>
  );
}
