create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  display_name text not null default '',
  email text not null unique,
  grade text not null default '',
  preferred_language text not null default 'en' check (preferred_language in ('en', 'mn')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null,
  topic text not null,
  difficulty text,
  score numeric not null check (score >= 0 and score <= 100),
  total_questions integer not null check (total_questions >= 0),
  correct_answers integer not null check (correct_answers >= 0),
  wrong_answers integer not null check (wrong_answers >= 0),
  answers jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now()
);

create table if not exists public.learning_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  xp integer not null default 0 check (xp >= 0),
  streak integer not null default 0 check (streak >= 0),
  activity_dates jsonb not null default '[]'::jsonb,
  completed_lessons jsonb not null default '[]'::jsonb,
  study_minutes jsonb not null default '{}'::jsonb,
  subject_progress jsonb not null default '{}'::jsonb,
  saved_items jsonb not null default '[]'::jsonb,
  achievements jsonb not null default '[]'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  workspace_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.quiz_results enable row level security;
alter table public.learning_progress enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users can view own quiz results"
  on public.quiz_results for select using (auth.uid() = user_id);
create policy "Users can insert own quiz results"
  on public.quiz_results for insert with check (auth.uid() = user_id);

create policy "Users can view own learning progress"
  on public.learning_progress for select using (auth.uid() = user_id);
create policy "Users can insert own learning progress"
  on public.learning_progress for insert with check (auth.uid() = user_id);
create policy "Users can update own learning progress"
  on public.learning_progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, display_name, email, grade, preferred_language)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'username', ''), split_part(new.email, '@', 1)),
    coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'grade', ''),
    coalesce(new.raw_user_meta_data->>'preferred_language', 'en')
  )
  on conflict (id) do nothing;

  insert into public.learning_progress (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
