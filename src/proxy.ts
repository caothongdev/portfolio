import { auth } from "@/lib/auth.config";
import { NextResponse } from "next/server";

function noIndex(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const proxy = auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const isAdmin = req.auth?.user?.role === "admin";
  const pathname = nextUrl.pathname;

  if (pathname.startsWith("/admin")) {
    // Allow access to the login page.
    if (pathname === "/admin/login") {
      if (isLoggedIn && isAdmin) {
        return noIndex(NextResponse.redirect(new URL("/admin", nextUrl)));
      }
      return noIndex(NextResponse.next());
    }

    if (!isLoggedIn) {
      const loginUrl = new URL("/admin/login", nextUrl);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return noIndex(NextResponse.redirect(loginUrl));
    }

    if (!isAdmin) {
      return noIndex(NextResponse.redirect(new URL("/", nextUrl)));
    }
  }

  return noIndex(NextResponse.next());
});

export const config = {
  matcher: ["/admin/:path*"],
};
