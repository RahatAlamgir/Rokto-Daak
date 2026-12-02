import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

type Urgency = "critical" | "urgent" | "normal";

const TONE: Record<Urgency, string> = {
  critical: "bg-danger-soft text-danger-soft-foreground",
  urgent: "bg-warning-soft text-warning-soft-foreground",
  normal: "bg-info-soft text-info-soft-foreground",
};

/** Color is never the only signal: the label is always shown, and only "critical" pulses. */
export function UrgencyChip({ urgency, className }: { urgency: Urgency; className?: string }) {
  const t = useTranslations("urgency");

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-semibold",
        TONE[urgency],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-[7px] rounded-full bg-current", urgency === "critical" && "animate-pulse")}
      />
      {t(urgency)}
    </span>
  );
}
