import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";

/**
* Every page lives under /en or /ar. Anything without a locale prefix gets
 * redirected, guessing from the browser's Accept-Language on first visit.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isLocale(pathname.split("/")[1])) return NextResponse.next();

  const preferred = (request.headers.get("accept-language") ?? "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const locale = preferred.startsWith("ar") ? "ar" : DEFAULT_LOCALE;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip the API, Next internals and anything that looks like a static file.
  matcher: ["/((?!api|_next/static|_next/image|.*\\.).*)"],
};
