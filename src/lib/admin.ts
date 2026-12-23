import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { sessionClient } from "./supabase";

/** What every admin action answers with. `fields` holds errors to show beside each field. */
export type Result = { ok: true; message?: string } | { ok: false; error: string; fields?: Record<string, string> };

/**
 * The signed-in admin, or null. Asks Supabase whether the login is still good
 * and whether the account is in the admins table, on every request. The
 * database's own rules check the same thing again on every read and write.
 */
export const getAdmin = cache(async () => {
  const db = await sessionClient();
  if (!db) return null;
  const { data } = await db.auth.getUser();
  if (!data.user) return null;
  const { data: admin } = await db.from("admins").select("name").eq("user_id", data.user.id).maybeSingle();
  return admin ? { db, email: data.user.email ?? "", name: admin.name as string } : null;
});

/** For pages: anyone who is not an admin goes to the login page. */
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/admin/login");
}

export const SIGNED_OUT: Result = {
  ok: false,
  error: "You've been signed out. Sign in again in another tab, then save here. Nothing you typed is lost.",
};
