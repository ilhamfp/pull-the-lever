import { QUESTIONS } from "./questions";
import { writeGame, writeIdentity } from "./local";
import { supabase } from "./supabase";

export const googleEnabled = ["true", "1"].includes(process.env.NEXT_PUBLIC_GOOGLE_AUTH ?? "");

export async function linkGoogle(roomId: string) {
  if (!googleEnabled || !supabase) throw new Error("Google save unavailable");
  const { data, error } = await supabase.auth.getSession();
  if (error || data.session?.user.id !== roomId) throw new Error("Player session unavailable");
  const linked = await supabase.auth.linkIdentity({
    provider: "google", options: { redirectTo: location.origin + "/me" },
  });
  if (linked.error) throw linked.error;
}

export async function signInForResult() {
  if (!googleEnabled || !supabase) throw new Error("Google sign-in unavailable");
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google", options: { redirectTo: location.origin + "/me?restore=1" },
  });
  if (error) throw error;
}

export async function restoreGoogleResult() {
  if (!googleEnabled || !supabase) throw new Error("Google sign-in unavailable");
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.identities?.some(identity => identity.provider === "google")) {
    throw new Error("Google sign-in was not completed.");
  }
  const id = data.user.id;
  const [player, profile] = await Promise.all([
    supabase.from("players").select("answers").eq("id", id).maybeSingle().throwOnError(),
    supabase.from("profiles").select("nickname,is_public,avatar_url").eq("id", id).maybeSingle().throwOnError(),
  ]);
  if (!player.data || !profile.data) return false;
  const answers = player.data.answers;
  if (!QUESTIONS.every(q => answers?.[q.id] === 0 || answers?.[q.id] === 1)) return false;

  let avatar: string | null = null;
  if (profile.data.avatar_url) {
    const png = await supabase.storage.from("avatars").download(id + "/avatar.png");
    if (png.error) throw png.error;
    avatar = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(png.data);
    });
  }
  writeIdentity({ roomId: id, nickname: profile.data.nickname, isPublic: profile.data.is_public, avatar });
  writeGame({ phase: "done", index: QUESTIONS.length - 1, answers });
  return true;
}
