import { Droplet } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  text?: string;
  action?: ReactNode;
}

export function EmptyState({ title, text, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-surface px-4 py-12 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Droplet className="size-8" aria-hidden="true" />
      </span>
      <h2 className="text-lg font-semibold">{title}</h2>
      {text ? <p className="max-w-sm text-base text-muted-foreground">{text}</p> : null}
      {action}
    </div>
  );
}
