import { NextResponse, type NextRequest } from "next/server";

// Production identity is enforced at the Cloudflare edge with Cloudflare Access.
// This middleware intentionally contains no third-party auth SDK or local bypass.
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
