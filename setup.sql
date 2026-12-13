-- HSC স্টাডি কোচ: ফ্রেন্ড ও চ্যাটের ডাটাবেস
-- Supabase → SQL Editor → New query → পুরোটা পেস্ট করে Run চাপো (একবারই)

-- ১. প্রোফাইল (নাম দিয়ে ফ্রেন্ড খোঁজার জন্য)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles read" on public.profiles;
drop policy if exists "profiles insert" on public.profiles;
drop policy if exists "profiles update" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated using (true);
create policy "profiles insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- ২. ফ্রেন্ড অনুরোধ
create table if not exists public.friendships (
  id bigint generated always as identity primary key,
  requester uuid not null references public.profiles(id) on delete cascade,
  addressee uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  unique (requester, addressee),
  check (requester <> addressee)
);
alter table public.friendships enable row level security;
drop policy if exists "fs read" on public.friendships;
drop policy if exists "fs insert" on public.friendships;
drop policy if exists "fs accept" on public.friendships;
drop policy if exists "fs delete" on public.friendships;
create policy "fs read" on public.friendships for select to authenticated using (requester = auth.uid() or addressee = auth.uid());
create policy "fs insert" on public.friendships for insert to authenticated with check (requester = auth.uid() and status = 'pending');
create policy "fs accept" on public.friendships for update to authenticated using (addressee = auth.uid()) with check (addressee = auth.uid());
create policy "fs delete" on public.friendships for delete to authenticated using (requester = auth.uid() or addressee = auth.uid());
revoke update on public.friendships from authenticated;
grant update (status) on public.friendships to authenticated;

-- ৩. মেসেজ (কখনো নিজে থেকে মোছা হয় না, কেউ মুছতে পারে না)
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  sender uuid not null references public.profiles(id) on delete cascade,
  receiver uuid not null references public.profiles(id) on delete cascade,
  body text check (char_length(body) <= 4000),
  media_url text,
  media_type text check (media_type in ('image','video')),
  created_at timestamptz not null default now(),
  delivered_at timestamptz,
  seen_at timestamptz,
  check (body is not null or media_url is not null)
);
create index if not exists messages_pair_idx on public.messages (sender, receiver, created_at desc);
create index if not exists messages_rcv_idx on public.messages (receiver, sender, created_at desc);
alter table public.messages enable row level security;
drop policy if exists "msg read" on public.messages;
drop policy if exists "msg insert" on public.messages;
drop policy if exists "msg update" on public.messages;
create policy "msg read" on public.messages for select to authenticated using (sender = auth.uid() or receiver = auth.uid());
create policy "msg insert" on public.messages for insert to authenticated with check (
  sender = auth.uid() and exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester = auth.uid() and f.addressee = receiver) or (f.addressee = auth.uid() and f.requester = receiver))
  )
);
create policy "msg update" on public.messages for update to authenticated using (receiver = auth.uid()) with check (receiver = auth.uid());
revoke update on public.messages from authenticated;
grant update (delivered_at, seen_at) on public.messages to authenticated;

-- ৪. "চ্যাট মুছো": শুধু নিজের দিক থেকে লুকায়, অন্যজনের চ্যাট থাকে
create table if not exists public.chat_clears (
  user_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  cleared_at timestamptz not null default now(),
  primary key (user_id, friend_id)
);
alter table public.chat_clears enable row level security;
drop policy if exists "cc read" on public.chat_clears;
drop policy if exists "cc insert" on public.chat_clears;
drop policy if exists "cc update" on public.chat_clears;
create policy "cc read" on public.chat_clears for select to authenticated using (user_id = auth.uid());
create policy "cc insert" on public.chat_clears for insert to authenticated with check (user_id = auth.uid());
create policy "cc update" on public.chat_clears for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create or replace function public.clear_chat(f uuid) returns void
language sql security invoker as $$
  insert into public.chat_clears (user_id, friend_id, cleared_at) values (auth.uid(), f, now())
  on conflict (user_id, friend_id) do update set cleared_at = now()
$$;

-- ৫. ছবি ও ভিডিওর জায়গা (সর্বোচ্চ ৫০ MB)
insert into storage.buckets (id, name, public, file_size_limit)
values ('chat-media', 'chat-media', true, 52428800)
on conflict (id) do update set file_size_limit = 52428800;
drop policy if exists "chat media upload" on storage.objects;
create policy "chat media upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'chat-media' and (storage.foldername(name))[1] = auth.uid()::text);
