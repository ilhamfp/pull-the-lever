import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase = typeof window !== "undefined" && url && key
  ? createClient(url, key, { auth: { flowType: "pkce" } })
  : null;

let signingIn: Promise<string> | undefined;
let retryAfter = 0;

async function getUserId() {
  if (!supabase || !navigator.onLine) throw new Error("Room unavailable");
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (data.session) return data.session.user.id;
  if (Date.now() < retryAfter) throw new Error("Sign-in is waiting to retry");
  const signed = await supabase.auth.signInAnonymously();
  if (signed.error) {
    retryAfter = Date.now() + (signed.error.status === 429 ? 60_000 : 5_000);
    throw signed.error;
  }
  return signed.data.user!.id;
}

export function roomUserId(): Promise<string> {
  signingIn ??= getUserId().finally(() => { signingIn = undefined; });
  return signingIn;
}
