import { cn } from "@/lib/utilities/cn";

interface ResolveXWordmarkProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}

const sizeClasses = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-2xl",
};

export function ResolveXWordmark({
  className,
  size = "md",
  inverted = false,
}: ResolveXWordmarkProps) {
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
          inverted ? "text-white" : "text-[#0B1F3A] dark:text-[#F8FAFC]"
        )}
      >
        Resolve
      </span>
      <span className="bg-gradient-to-br from-[#2563EB] to-[#14B8A6] bg-clip-text text-transparent font-extrabold">
        X
      </span>
    </span>
  );
}
