-- Supabase's table-wide defaults override the host-only restriction on hidden.
-- A table-level revoke also clears column grants, so restore the permitted columns.
revoke insert, update, delete, truncate on public.profiles from anon, authenticated;
grant insert (id, nickname, avatar_url, is_public, updated_at),
      update (nickname, avatar_url, is_public, updated_at)
  on public.profiles to authenticated;
