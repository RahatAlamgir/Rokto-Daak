import { forwardRef, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Phone field with a fixed +88 prefix. Users type the 11-digit number. */
export const PhoneInput = forwardRef<HTMLInputElement, Omit<ComponentProps<"input">, "type">>(
  function PhoneInput({ className, ...props }, ref) {
    return (
      <div
        className={cn(
          "flex h-12 overflow-hidden rounded-sm border border-input bg-surface focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
          "has-[input[aria-invalid=true]]:border-destructive",
          className,
        )}
      >
        <span
          aria-hidden="true"
          className="flex items-center border-r border-input bg-surface-muted px-3 font-semibold"
        >
          +88
        </span>
        <input
          ref={ref}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="01XXXXXXXXX"
          className="min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground"
          {...props}
        />
      </div>
    );
  },
);
