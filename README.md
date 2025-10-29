This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Supabase Setup

1) Create a Supabase project. Get your project URL and keys from Project Settings → API.

2) Add environment variables in a `.env.local` file:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

3) Create tables and RLS policies. Run the SQL below in the Supabase SQL editor:

```sql
-- profiles table (optional for extension later)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  created_at timestamp with time zone default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by owner" on public.profiles
  for select using (auth.uid() = id);

create policy "Profiles are insertable by owner" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Profiles are updatable by owner" on public.profiles
  for update using (auth.uid() = id);

-- Allow any signed-in user to read basic profile info (needed to show author names)
create policy "Profiles are viewable by authenticated users" on public.profiles
  for select using (auth.role() = 'authenticated');

-- keep email in sync (optional trigger)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce((new.raw_user_meta_data->>'full_name'), null)
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row
  execute function public.handle_new_user();

-- posts table owned by user
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text,
  created_at timestamp with time zone default now()
);

alter table public.posts enable row level security;

-- Allow users to manage only their own posts
create policy "Everyone can read posts" on public.posts
  for select using (true);

create policy "Users can insert their posts" on public.posts
  for insert with check (auth.uid() = user_id);

create policy "Users can update their posts" on public.posts
  for update using (auth.uid() = user_id);

create policy "Users can delete their posts" on public.posts
  for delete using (auth.uid() = user_id);

-- Ensure user_id defaults to the current user on insert from the client
create or replace function public.set_current_user_id()
returns trigger as $$
begin
  if new.user_id is null then
    new.user_id := auth.uid();
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_posts_insert_set_user on public.posts;
create trigger on_posts_insert_set_user
  before insert on public.posts for each row
  execute function public.set_current_user_id();

-- COMMENTS
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamp with time zone default now()
);

alter table public.comments enable row level security;

-- Only signed-in users can read comments
create policy "Authenticated users can read comments" on public.comments
  for select using (auth.role() = 'authenticated');

-- Any signed-in user can create comments as themselves
create policy "Users can insert their comments" on public.comments
  for insert with check (auth.uid() = user_id);

-- Only owner can update/delete their comments
create policy "Users can update their comments" on public.comments
  for update using (auth.uid() = user_id);

create policy "Users can delete their comments" on public.comments
  for delete using (auth.uid() = user_id);

-- Default user_id to current user on insert
create or replace function public.set_current_user_id_comments()
returns trigger as $$
begin
  if new.user_id is null then
    new.user_id := auth.uid();
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_comments_insert_set_user on public.comments;
create trigger on_comments_insert_set_user
  before insert on public.comments for each row
  execute function public.set_current_user_id_comments();
```

4) Run the app:

```
npm run dev
```

Open `/signup` to create an account, then go to `/dashboard` to create and manage posts. Realtime updates are enabled via Supabase channel subscriptions.
