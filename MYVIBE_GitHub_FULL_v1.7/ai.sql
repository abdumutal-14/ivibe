-- Run AFTER supabase.sql (or on existing MYVIBE DB). Safe to rerun.
alter table public.tracks add column if not exists lyrics_ai jsonb;
create table if not exists public.myvibe_ai_usage (
 owner uuid not null references auth.users(id) on delete cascade,
 day date not null, action text not null, count integer not null default 0,
 primary key(owner,day,action)
);
alter table public.myvibe_ai_usage enable row level security;
revoke all on public.myvibe_ai_usage from anon,authenticated;
create or replace function public.myvibe_ai_take_quota(p_action text) returns boolean
language plpgsql security definer set search_path='' as $$
declare n integer; cap integer; uid uuid := auth.uid();
begin
 if uid is null or p_action not in ('lyrics','recommend') then return false; end if;
 cap := case when p_action='lyrics' then 10 else 20 end;
 insert into public.myvibe_ai_usage as u(owner,day,action,count)
 values(uid,(now() at time zone 'UTC')::date,p_action,1)
 on conflict(owner,day,action) do update set count=u.count+1 where u.count<cap
 returning count into n;
 return n is not null;
end; $$;
revoke all on function public.myvibe_ai_take_quota(text) from public,anon;
grant execute on function public.myvibe_ai_take_quota(text) to authenticated;
