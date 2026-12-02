import { formatDistanceToNowStrict } from "date-fns";
import { bn, enUS } from "date-fns/locale";
import type { Locale } from "@/i18n/config";

/** Intl locale tags: Bangla digits for `bn`, Latin for `en`. */
const INTL_LOCALE: Record<Locale, string> = { bn: "bn-BD", en: "en-US" };

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale]).format(value);
}

export function formatDate(date: Date | string, locale: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string, locale: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

/** "৩ ঘণ্টা আগে" / "3 hours ago" (or "in 3 hours" for future dates). */
export function formatRelative(date: Date | string, locale: Locale): string {
  return formatDistanceToNowStrict(new Date(date), {
    addSuffix: true,
    locale: locale === "bn" ? bn : enUS,
  });
}
