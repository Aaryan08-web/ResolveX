import { cn } from "@/lib/utilities/cn";

interface JanSetuWordmarkProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}

const sizeClasses = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-2xl",
};

export function JanSetuWordmark({
  className,
  size = "md",
  inverted = false,
}: JanSetuWordmarkProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline font-bold tracking-tight select-none",
        sizeClasses[size],
        className
      )}
    >
      <span
        className={cn(
          inverted
            ? "text-white"
            : "text-[#0B1F3A] dark:text-[#F8FAFC]"
        )}
      >
        Jan
      </span>
      <span
        className={cn(
          inverted
            ? "text-[#2DD4BF]"
            : "text-[#0D9488] dark:text-[#2DD4BF]"
        )}
      >
        Setu
      </span>
    </span>
  );
}
