import { Lock, MessageCircle, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatPhone, telHref, whatsappHref } from "@/lib/phone";

interface ContactCardProps {
  name: string;
  phone: string;
  altPhone?: string | null;
  /** Shown above the name, e.g. "Requester" or "Donor". */
  roleLabel: string;
  /** Show the privacy note. Donors see it; requesters don't need it. */
  showPrivacyNote?: boolean;
}

/** A revealed phone number with Call and WhatsApp buttons. */
export function ContactCard({ name, phone, altPhone, roleLabel, showPrivacyNote }: ContactCardProps) {
  const t = useTranslations("contact");

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface-muted p-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm text-muted-foreground">{roleLabel}</span>
        <span className="text-base font-semibold">{name}</span>
        <span className="text-lg font-bold tabular-nums">{formatPhone(phone)}</span>
        {altPhone ? (
          <span className="text-sm text-muted-foreground">
            {t("alt")}: <span className="tabular-nums">{formatPhone(altPhone)}</span>
          </span>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <a
          href={telHref(phone)}
          className="flex h-12 items-center justify-center gap-2 rounded-md bg-primary text-base font-bold text-primary-foreground hover:bg-primary-hover"
        >
          <Phone className="size-5" aria-hidden="true" />
          {t("call")}
        </a>
        <a
          href={whatsappHref(phone)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 items-center justify-center gap-2 rounded-md border-[1.5px] border-success text-base font-bold text-success-soft-foreground hover:bg-success-soft"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          WhatsApp
        </a>
      </div>
      {showPrivacyNote ? (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Lock className="size-4 shrink-0" aria-hidden="true" />
          {t("privacy")}
        </p>
      ) : null}
    </div>
  );
}
