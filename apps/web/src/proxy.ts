import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

const PUBLIC_PATHS = [
  "/giris",
  "/kayit",
  "/sifre-sifirla",
  "/api/auth",
];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  if (!req.auth && !isPublic) {
    const loginUrl = new URL("/giris", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (req.auth && (pathname === "/giris" || pathname === "/kayit")) {
    return NextResponse.redirect(new URL("/panel", req.url));
  }

  if (pathname === "/") {
    if (req.auth) {
      return NextResponse.redirect(new URL("/panel", req.url));
    }
    return NextResponse.redirect(new URL("/giris", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons|manifest.json).*)",
  ],
};
