import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormAlertProps {
  tone: "error" | "success";
  children: React.ReactNode;
}

export function FormAlert({ tone, children }: FormAlertProps) {
  const Icon = tone === "error" ? AlertCircle : CheckCircle2;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-md p-3 text-[15px] font-medium",
        tone === "error"
          ? "bg-danger-soft text-danger-soft-foreground"
          : "bg-success-soft text-success-soft-foreground",
      )}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
