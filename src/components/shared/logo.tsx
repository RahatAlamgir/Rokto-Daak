import { cn } from "@/lib/utils";

/** Blood drop with three signal arcs: "a call". */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <path
        d="M16 2.5C20.6 8.6 26 14.2 26 19.5a10 10 0 0 1-20 0C6 14.2 11.4 8.6 16 2.5z"
        fill="var(--primary)"
      />
      <path
        d="M12.5 21.5a4 4 0 0 1 7 0M10 18.5a7.5 7.5 0 0 1 12 0"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="24" r="1.6" fill="var(--primary-foreground)" />
    </svg>
  );
}
