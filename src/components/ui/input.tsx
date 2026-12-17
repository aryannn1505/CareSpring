import * as React from "react";
import { cn } from "@/lib/utils";

// Shared look for inputs, selects and textareas
export const fieldClasses =
  "w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-ink placeholder:text-ink-muted transition-shadow focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-red-400 aria-[invalid=true]:focus-visible:ring-red-400/30";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input ref={ref} type={type} className={cn(fieldClasses, "h-10", className)} {...props} />
  )
);
Input.displayName = "Input";
