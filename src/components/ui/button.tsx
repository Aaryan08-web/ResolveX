import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utilities/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[#2563EB] text-white shadow-sm hover:bg-[#1D4ED8] active:scale-[0.99]",
        secondary:
          "bg-[#0D9488] text-white shadow-sm hover:bg-[#0F766E] active:scale-[0.99]",
        outline:
          "border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] text-[#0F172A] dark:text-[#F8FAFC] hover:bg-slate-50 dark:hover:bg-[#15253C]",
        ghost:
          "text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#15253C] hover:text-[#0F172A] dark:hover:text-white",
        navy:
          "bg-[#0B1F3A] text-white shadow-sm hover:bg-[#132F54] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8]",
        destructive:
          "bg-[#DC2626] text-white shadow-sm hover:bg-[#B91C1C]",
        link: "text-[#2563EB] dark:text-blue-400 underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        md: "h-10 px-4.5 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
