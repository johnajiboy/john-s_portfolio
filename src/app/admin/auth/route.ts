import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { sessionClient } from "@/lib/supabase";

/** Where the link in a password email lands: signs the person in, then asks for a new password. */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const db = await sessionClient();
  const code = query.get("code");
  const token = query.get("token_hash");
  const type = query.get("type") as EmailOtpType | null;

  let ok = false;
  if (db && code) ok = !(await db.auth.exchangeCodeForSession(code)).error;
  else if (db && token && type) ok = !(await db.auth.verifyOtp({ token_hash: token, type })).error;

  // A path, not a full address: the server's own idea of its address can differ
  // from the browser's, and the login cookie only works on the browser's.
  redirect(ok ? "/admin/password" : "/admin/forgot?expired=1");
}
