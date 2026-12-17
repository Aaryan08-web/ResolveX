import { cn } from "@/lib/utilities/cn";
import { ResolveXIcon } from "./ResolveXIcon";
import { ResolveXWordmark } from "./ResolveXWordmark";

interface ResolveXLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  inverted?: boolean;
}

const iconSizes = {
  sm: 28,
  md: 36,
  lg: 44,
};

export function ResolveXLogo({
  className,
  size = "md",
  showTagline = false,
  inverted = false,
}: ResolveXLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <ResolveXIcon size={iconSizes[size]} />
      <div className="flex flex-col leading-none">
        <ResolveXWordmark size={size} inverted={inverted} />
        {showTagline && (
          <span
            className={cn(
              "mt-0.5 text-[10px] font-medium tracking-wide uppercase",
              inverted
                ? "text-slate-300"
                : "text-slate-500 dark:text-slate-400"
            )}
          >
            Civic Intelligence
          </span>
        )}
      </div>
    </div>
  );
}
