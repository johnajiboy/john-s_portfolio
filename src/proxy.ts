import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Reachable while signed out. Everything else under /admin needs a login.
const OPEN = ["/admin/login", "/admin/forgot", "/admin/auth"];

/**
 * Runs before any admin page. Keeps the login fresh and sends signed-out
 * visitors to the login page. This is only the first gate: every page and every
 * action also checks for an admin account itself (src/lib/admin.ts).
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response; // the admin shows how to connect it

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  // Checks the login's signature, and renews it when it has run out.
  const { data } = await supabase.auth.getClaims();

  // Saving while signed out is answered by the action itself, so nothing typed is lost.
  if (data?.claims || request.method !== "GET" || OPEN.includes(request.nextUrl.pathname)) return response;

  const login = NextResponse.redirect(new URL("/admin/login", request.url));
  for (const cookie of response.cookies.getAll()) login.cookies.set(cookie);
  login.headers.set("Cache-Control", "private, no-store");
  return login;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
