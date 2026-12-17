import { useId } from "react";
import { cn } from "@/lib/utilities/cn";

interface ResolveXIconProps {
  className?: string;
  size?: number;
}

export function ResolveXIcon({ className, size = 36 }: ResolveXIconProps) {
  const gradAId = useId();
  const gradBId = useId();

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
          id={gradAId}
          x1="8"
          y1="8"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient
          id={gradBId}
          x1="8"
          y1="32"
          x2="32"
          y2="8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#14B8A6" />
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
        d="M11 11L20 20L29 29"
        stroke={`url(#${gradAId})`}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 29L20 20L30.5 10.5"
        stroke={`url(#${gradBId})`}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="11" r="2.2" fill="#60A5FA" />
      <circle cx="11" cy="29" r="2.2" fill="#3B82F6" />
      <circle
        cx="30.5"
        cy="10.5"
        r="2.5"
        fill="#14B8A6"
        className="stroke-[#0B1F3A] dark:stroke-[#0F1D30]"
        strokeWidth="1"
      />
    </svg>
  );
}
