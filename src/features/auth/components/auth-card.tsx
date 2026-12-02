import type { ReactNode } from "react";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Simple centered card used by every auth screen. Forms max out at 560px. */
export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col gap-6 rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-8">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-[26px] font-bold leading-[1.35] md:text-[32px]">{title}</h1>
        {subtitle ? <p className="text-base text-muted-foreground">{subtitle}</p> : null}
      </header>
      {children}
      {footer ? (
        <footer className="border-t border-border pt-5 text-center text-[15px] text-muted-foreground">
          {footer}
        </footer>
      ) : null}
    </div>
  );
}
