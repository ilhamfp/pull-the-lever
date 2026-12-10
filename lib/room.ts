import { position, quadrant, type Answers, type Dot } from "./game";
import { type Identity } from "./local";
import { roomUserId, supabase } from "./supabase";

export async function saveResponses(answers: Answers) {
  // Even an empty answer set establishes the anonymous session on the first question.
  const player_id = await roomUserId();
  const rows = Object.entries(answers).map(([question_id, option_idx]) => ({ player_id, question_id, option_idx }));
  if (rows.length) {
    await supabase!.from("responses").upsert(rows, { onConflict: "player_id,question_id" }).throwOnError();
  }
}

export async function roomSplit(questionId: string) {
  if (!supabase || !navigator.onLine) return null;
  const { data, error } = await supabase.from("question_stats").select("option_idx,n").eq("question_id", questionId);
  if (error || !data) return null;
  const counts = [0, 0];
  for (const row of data) counts[row.option_idx] = row.n;
  const total = counts[0] + counts[1];
  if (total < 3) return null;
  const first = Math.round(100 * counts[0] / total);
  return [first, 100 - first];
}

async function saveProfile(id: string, identity: Identity, avatarUrl: string | null) {
  const fields = {
    nickname: identity.nickname,
    avatar_url: avatarUrl,
    is_public: identity.isPublic,
    updated_at: new Date().toISOString(),
  };
  const profiles = supabase!.from("profiles");
  // A merge on every column would require UPDATE permission on the immutable id.
  const updateOwn = () => profiles.update(fields).eq("id", id).select("id").throwOnError();
  if ((await updateOwn()).data.length) return;
  const { error } = await profiles.insert({ id, ...fields });
  if (error?.code === "23505") await updateOwn();
  else if (error) throw error;
}

export async function saveResult(answers: Answers, identity: Identity): Promise<string> {
  const id = await roomUserId();
  const client = supabase!;
  const pos = position(answers);
  await saveResponses(answers);
  await client.from("players").upsert({
    id, ...pos, archetype: quadrant(pos).name, answers, updated_at: new Date().toISOString(),
  }).throwOnError();

  const avatars = client.storage.from("avatars");
  const path = id + "/avatar.png";
  if (!identity.isPublic || !identity.avatar) {
    await saveProfile(id, identity, null);
    const { error } = await avatars.remove([path]);
    if (error) throw error;
  } else {
    const image = await (await fetch(identity.avatar)).blob();
    const { error } = await avatars.upload(path, image, { contentType: "image/png", upsert: true });
    if (error) throw error;
    await saveProfile(id, identity, avatars.getPublicUrl(path).data.publicUrl + "?v=" + Date.now());
  }
  return id;
}

type Timestamped = { updated_at: string };
type ProfileRow = { id: string; nickname: string; avatar_url: string | null };
export type RoomPlayer = Dot & { profile: ProfileRow | null };
export type RoomView = "markers" | "matches";

async function readPages<T>(load: (from: number, to: number) => PromiseLike<{
  data: T[] | null; error: { message: string } | null;
}>): Promise<T[]> {
  const all: T[] = [];
  const size = 500;
  for (let from = 0; ; from += size) {
    const { data, error } = await load(from, from + size - 1);
    if (error || !data) throw new Error(error?.message ?? "Room unavailable");
    all.push(...data);
    if (data.length < size) return all;
  }
}

function snapshotVersion(rows: Timestamped[]) {
  const latest = rows.reduce((max, row) => row.updated_at > max ? row.updated_at : max, "");
  return `${rows.length}:${latest}`;
}

// A profile becoming private can disappear without a readable Realtime event.
export async function roomVersion() {
  if (!supabase || !navigator.onLine) throw new Error("Room unavailable");
  const [players, profiles] = await Promise.all([
    supabase.from("players").select("updated_at", { count: "exact" }).order("updated_at", { ascending: false }).limit(1).throwOnError(),
    supabase.from("profiles").select("updated_at", { count: "exact" }).eq("is_public", true).eq("hidden", false)
      .order("updated_at", { ascending: false }).limit(1).throwOnError(),
  ]);
  return [players, profiles].map(({ count, data }) => `${count}:${data[0]?.updated_at ?? ""}`).join("|");
}

export async function loadRoom(view: RoomView) {
  if (!supabase || !navigator.onLine) throw new Error("Room unavailable");
  const client = supabase;
  const table = client.from("players");
  const [players, profiles] = await Promise.all([
    readPages<Dot & Timestamped>((from, to) => {
      const query = view === "matches" ? table.select("id,x,y,updated_at,answers") : table.select("id,x,y,updated_at");
      return query.order("id").range(from, to);
    }),
    readPages<ProfileRow & Timestamped>((from, to) => client.from("profiles").select("id,nickname,avatar_url,updated_at")
      .eq("is_public", true).eq("hidden", false).order("id").range(from, to)),
  ]);
  const byId = new Map(profiles.map(profile => {
    const path = client.storage.from("avatars").getPublicUrl(profile.id + "/avatar.png").data.publicUrl;
    const url = profile.avatar_url;
    return [profile.id, { ...profile, avatar_url: url === path || url?.split("?")[0] === path ? url : null }] as const;
  }));
  return {
    players: players.map(player => ({ ...player, profile: byId.get(player.id) ?? null })),
    version: snapshotVersion(players) + "|" + snapshotVersion(profiles),
  };
}
