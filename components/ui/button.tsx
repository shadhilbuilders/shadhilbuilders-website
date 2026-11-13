import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 dark:focus-visible:ring-brand-secondary disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        // Solid primary CTA - green (secondary) for contrast on white.
        // Navy label, not white: white on #62b132 is 2.67:1 and fails AA.
        default: "bg-brand-secondary text-on-brand-secondary hover:bg-brand-secondary-dark",
        dark: "bg-brand-primary text-on-brand hover:bg-brand-primary-dark",
        // Outline - navy primary border, fills on hover.
        outline: "border border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-on-brand dark:border-brand-secondary dark:text-brand-secondary dark:hover:bg-brand-secondary dark:hover:text-on-brand-secondary",
        ghost: "text-ink hover:bg-surface",
        whatsapp: "bg-[#25d366] text-on-brand-secondary hover:opacity-90",
        // Inline text button for body copy. Overrides the base size, weight and
        // display so it sits inside a sentence instead of standing alone, and
        // carries the brand accent plus an always-on underline so it reads as
        // clickable without relying on colour alone.
        // Pair with size="none" so the size's padding is never emitted.
        // Tuned for the dark hero band; on a light surface pass a colour
        // override through className.
        link: "inline h-auto p-0 bg-transparent text-[length:inherit] font-normal text-brand-secondary underline decoration-brand-secondary/50 underline-offset-4 transition-colors hover:text-brand-secondary-light hover:decoration-brand-secondary",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-8 text-base",
        // Emits no spacing at all. Required by `link`: cva appends size classes
        // after variant classes, so `default`'s px-5 py-2 would otherwise beat
        // the variant's p-0 and indent an inline link inside a sentence.
        none: "",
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