import { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const nextIntlMiddleware = createMiddleware(routing);

export default function middleware(req: NextRequest) {
  console.log("Host header:", req.headers.get("host"));
  // req.headers.set("host", "form.visionpme.ca"); // Uncomment for debugging if needed
  return nextIntlMiddleware(req);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
