-- Run once in a NEW dedicated Supabase project (SQL Editor).
create table if not exists public.tracks (
 id uuid primary key, owner uuid not null references auth.users(id) on delete cascade,
 title text not null, filename text not null, mime text not null, path text not null unique,
 created_at timestamptz not null default now(),
 constraint owner_path check (split_part(path,'/',1)=owner::text)
);
alter table public.tracks enable row level security;
revoke all on public.tracks from anon;
grant select,insert,update,delete on public.tracks to authenticated;
create policy "Own tracks select" on public.tracks for select to authenticated using (owner=(select auth.uid()));
create policy "Own tracks insert" on public.tracks for insert to authenticated with check (owner=(select auth.uid()));
create policy "Own tracks update" on public.tracks for update to authenticated using (owner=(select auth.uid())) with check (owner=(select auth.uid()));
create policy "Own tracks delete" on public.tracks for delete to authenticated using (owner=(select auth.uid()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('music','music',false,20971520,array['audio/mpeg','audio/mp4','audio/aac','audio/wav','audio/flac','audio/aiff']) on conflict (id) do nothing;
create policy "Own music read" on storage.objects for select to authenticated using (bucket_id='music' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Own music insert" on storage.objects for insert to authenticated with check (bucket_id='music' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Own music update" on storage.objects for update to authenticated using (bucket_id='music' and (storage.foldername(name))[1]=(select auth.uid())::text) with check (bucket_id='music' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Own music delete" on storage.objects for delete to authenticated using (bucket_id='music' and (storage.foldername(name))[1]=(select auth.uid())::text);
