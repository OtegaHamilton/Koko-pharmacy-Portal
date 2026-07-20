import { InputHTMLAttributes, ReactNode, forwardRef } from "react";
import { cn } from "@/lib/utils/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Optional leading icon (e.g. a lucide icon element). */
  leadingIcon?: ReactNode;
  /** Optional trailing element (e.g. password visibility toggle). */
  trailing?: ReactNode;
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { leadingIcon, trailing, hasError = false, className, ...props },
  ref,
) {
  return (
    <div className="relative">
      {leadingIcon && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint">
          {leadingIcon}
        </span>
      )}
      <input
        ref={ref}
        className={cn(
          "w-full rounded-xl bg-brand-light px-4 py-3 text-sm text-ink placeholder:text-ink-faint",
          "border border-transparent transition-colors",
          "focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-ring/60",
          leadingIcon ? "pl-10" : undefined,
          trailing ? "pr-10" : undefined,
          hasError && "border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200",
          className,
        )}
        {...props}
      />
      {trailing && (
        <span className="absolute right-2 top-1/2 -translate-y-1/2">{trailing}</span>
      )}
    </div>
  );
});
