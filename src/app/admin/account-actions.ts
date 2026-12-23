"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAdmin, SIGNED_OUT, type Result } from "@/lib/admin";
import { publicClient, sessionClient } from "@/lib/supabase";

const UNREACHABLE: Result = { ok: false, error: "Couldn't reach the login service. Try again in a moment." };
const TOO_MANY: Result = { ok: false, error: "Too many tries. Wait 15 minutes, then try again." };
const read = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

/** Ten tries every 15 minutes for each address, counted in the database. */
async function allowed(what: string) {
  const db = publicClient(); // not the visitor's login, which may have run out
  if (!db) return UNREACHABLE;
  const h = await headers();
  const address = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const attempt_key = createHash("sha256").update(`${what}|${address}`).digest("hex");
  const { data, error } = await db.rpc("allow_attempt", { attempt_key });
  if (error) return UNREACHABLE;
  return data ? null : TOO_MANY;
}

export async function signIn(_: Result | null, form: FormData): Promise<Result> {
  const email = read(form, "email").trim();
  const password = read(form, "password");
  if (!email || !password) return { ok: false, error: "Enter your email and password." };

  const blocked = await allowed("login");
  if (blocked) return blocked;

  const db = (await sessionClient())!;
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error?.status === 429) return TOO_MANY;
  if (error && error.status !== 400) return UNREACHABLE;
  // The same answer for a wrong password and for an account without access.
  const { data: admin } = data.user
    ? await db.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle()
    : { data: null };
  if (!admin) {
    if (data.user) await db.auth.signOut({ scope: "local" });
    return { ok: false, error: "That email and password don't match an admin account." };
  }
  redirect("/admin");
}

export async function signOut() {
  await (await sessionClient())?.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function requestReset(_: Result | null, form: FormData): Promise<Result> {
  const email = read(form, "email").trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: "Enter the email you sign in with." };

  const blocked = await allowed("reset");
  if (blocked) return blocked;

  const origin = (await headers()).get("origin");
  const { error } = await (await sessionClient())!.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/admin/auth` });
  if (error?.status === 429) return { ok: false, error: "A link was sent a moment ago. Wait a while before asking for another." };
  // Never says whether the account exists.
  return { ok: true, message: "If that email has an account, a link is on its way. Open it in this browser." };
}

export async function setPassword(_: Result | null, form: FormData): Promise<Result> {
  const me = await getAdmin();
  if (!me) return SIGNED_OUT;
  const password = read(form, "password");
  if (password.length < 12) return { ok: false, error: "Use at least 12 characters." };
  if (password !== read(form, "again")) return { ok: false, error: "The two passwords don't match." };

  const { error } = await me.db.auth.updateUser({ password });
  if (error?.code === "same_password") return { ok: false, error: "That's already your password. Choose a new one." };
  if (error?.code === "weak_password") return { ok: false, error: "That password is too easy to guess. Try a longer one." };
  if (error) return UNREACHABLE;
  await me.db.auth.signOut({ scope: "others" }); // anyone using the old password is signed out
  redirect("/admin");
}
