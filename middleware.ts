import createMiddleware from "next-intl/middleware";
import { auth } from "@/lib/auth";
import { routing } from "@/i18n/routing";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const intlMiddleware = createMiddleware(routing);

const adminPaths = ["/admin"];
const ownerPaths = ["/owner"];
const authPaths = ["/login", "/verify-otp"];

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Strip locale prefix for role checks
  const strippedPath = pathname.replace(/^\/(uz|en)/, "") || "/";

  const isAdminPath = adminPaths.some((p) => strippedPath.startsWith(p));
  const isOwnerPath = ownerPaths.some((p) => strippedPath.startsWith(p));

  if (isAdminPath || isOwnerPath) {
    const session = await auth();

    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (isAdminPath && session.user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }

    if (isOwnerPath && session.user.role !== "OWNER") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
