import { cn } from "@/lib/utilities/cn";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-slate-200/80 dark:bg-[#15253C]",
        className
      )}
      {...props}
    />
  );
}
