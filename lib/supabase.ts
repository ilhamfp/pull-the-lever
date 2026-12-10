import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { authStorageKey, playerSlot, readPlayerSlot } from "./replays";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export function createPlayerClient(slot: string) {
  return typeof window !== "undefined" && url && key
    ? createClient(url, key, { auth: { flowType: "pkce", storageKey: authStorageKey(slot),
      detectSessionInUrl: slot === playerSlot, autoRefreshToken: slot === playerSlot } })
    : null;
}

export const supabase = createPlayerClient(playerSlot);
const signingIn = new WeakMap<SupabaseClient, Promise<string>>();
let retryAfter = 0;

async function getUserId(client: SupabaseClient, expectedId?: string) {
  if (client === supabase && readPlayerSlot() !== playerSlot) throw new Error("This game has ended");
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  if (expectedId && data.session?.user.id !== expectedId) throw new Error("Player session unavailable");
  if (data.session) return data.session.user.id;
  if (Date.now() < retryAfter) throw new Error("Sign-in is waiting to retry");
  const signed = await client.auth.signInAnonymously();
  if (signed.error) {
    retryAfter = Date.now() + (signed.error.status === 429 ? 60_000 : 5_000);
    throw signed.error;
  }
  return signed.data.user!.id;
}

export async function roomUserId(client: SupabaseClient, expectedId?: string): Promise<string> {
  if (!navigator.onLine) throw new Error("Room unavailable");
  let request = signingIn.get(client);
  if (!request) {
    const signIn = () => getUserId(client, expectedId);
    const signInOnce = async () => navigator.locks
      ? await navigator.locks.request("pull-the-lever.sign-in", signIn)
      : await signIn();
    request = signInOnce().finally(() => signingIn.delete(client));
    signingIn.set(client, request);
  }
  const id = await request;
  if (expectedId && expectedId !== id) throw new Error("Player session unavailable");
  return id;
}
