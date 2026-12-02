import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";
import { supabaseKey, supabaseUrl } from "./env";
import { ONBOARDED_COOKIE } from "./onboarded";

/** Pages that need a logged-in user. */
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/donors",
  "/notifications",
  "/onboarding",
  "/profile",
  "/settings",
];
const PROTECTED_PATTERNS = [/^\/requests\/new$/, /^\/requests\/[^/]+\/edit$/];

/** Pages only for guests. */
const GUEST_ONLY = ["/login", "/signup", "/forgot-password"];

function isProtected(path: string) {
  return (
    PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`)) ||
    PROTECTED_PATTERNS.some((re) => re.test(path))
  );
}

/** Refreshes the Supabase session cookie and applies the route rules. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // Validates the token signature; do not run code between client creation and this call.
  const { data } = await supabase.auth.getClaims();
  const loggedIn = Boolean(data?.claims);
  const path = request.nextUrl.pathname;

  const redirectTo = (pathname: string, next?: string) => {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = "";
    if (next) url.searchParams.set("next", next);
    const redirect = NextResponse.redirect(url);
    // Keep any refreshed session cookies on the redirect.
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie);
    }
    return redirect;
  };

  if (!loggedIn && isProtected(path)) {
    return redirectTo("/login", path + request.nextUrl.search);
  }
  if (loggedIn && GUEST_ONLY.includes(path)) {
    return redirectTo("/dashboard");
  }

  // Members must finish onboarding before using the app.
  const userId = typeof data?.claims?.sub === "string" ? data.claims.sub : null;
  if (userId && isProtected(path)) {
    let onboarded = request.cookies.get(ONBOARDED_COOKIE)?.value === userId;

    if (!onboarded) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_onboarded")
        .eq("id", userId)
        .maybeSingle();
      onboarded = Boolean(profile?.is_onboarded);
      if (onboarded) {
        response.cookies.set(ONBOARDED_COOKIE, userId, {
          path: "/",
          maxAge: 60 * 60 * 24 * 365,
          sameSite: "lax",
        });
      }
    }

    if (!onboarded && path !== "/onboarding") return redirectTo("/onboarding");
    if (onboarded && path === "/onboarding") return redirectTo("/dashboard");
  }

  return response;
}
