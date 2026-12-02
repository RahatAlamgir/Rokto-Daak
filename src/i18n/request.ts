import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "./config";

export default getRequestConfig(async () => {
  const store = await cookies();
  const cookie = store.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookie) ? cookie : DEFAULT_LOCALE;

  return {
    locale,
    // Times are always shown in Bangladesh time, whatever the server's timezone is.
    timeZone: "Asia/Dhaka",
    // Reference time for relative dates ('3 hours ago'). Fixed per request so server and browser agree.
    now: new Date(),
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
