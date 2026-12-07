import { NextResponse, type NextRequest } from "next/server";

/**
 * Romanian lives at unprefixed URLs (/, /gold-gym…), English under /en.
 * Internally every page sits in app/[lang], so unprefixed requests are rewritten to /ro/…
 * and anyone typing /ro/… is redirected to the clean URL.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();
  if (pathname === "/ro" || pathname.startsWith("/ro/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  const url = request.nextUrl.clone();
  url.pathname = `/ro${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // skip Next internals, the icon and any file with an extension (images, fonts…)
  matcher: ["/((?!_next/|icon|.*\\.[\\w]+$).*)"],
};
