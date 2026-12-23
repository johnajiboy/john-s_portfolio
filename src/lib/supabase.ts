import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import { cookies } from "next/headers";

/** The project's address and publishable key, or null until Supabase is connected. */
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

/** Reads what any visitor may read. Never sees drafts: the database's own rules hide them. */
export function publicClient() {
  const env = supabaseEnv();
  if (!env) return null;
  return createClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    // Always ask the database. Next.js otherwise keeps answers between builds,
    // and a new deploy would bring back old text. getSite() does the caching.
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

/** Acts as whoever is signed in, using the login cookie. A new one for every request. */
export async function sessionClient() {
  const env = supabaseEnv();
  if (!env) return null;
  const store = await cookies();
  await io(); // Supabase reads the clock, so never while Next.js prepares a page ahead of a visit
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Pages cannot write cookies; src/proxy.ts has already refreshed the login.
        }
      },
    },
  });
}

export const photoUrl = (path: string) => `${supabaseEnv()?.url}/storage/v1/object/public/site/${path}`;
