import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 dark:focus-visible:ring-brand-secondary disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        // Solid primary CTA - green (secondary) for contrast on white.
        default: "bg-brand-secondary text-on-brand hover:bg-brand-secondary-dark",
        dark: "bg-brand-primary text-on-brand hover:bg-brand-primary-dark",
        // Outline - navy primary border, fills on hover.
        outline: "border border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-on-brand dark:border-brand-secondary dark:text-brand-secondary dark:hover:bg-brand-secondary dark:hover:text-on-brand",
        ghost: "text-ink hover:bg-surface",
        whatsapp: "bg-[#25d366] text-white hover:opacity-90",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-8 text-base",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };