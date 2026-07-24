-- ============================================
-- STEP 1: Create the profiles table
-- ============================================

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  email text not null,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Team members can view each other's profiles"
  on profiles for select
  using (
    auth.uid() = id
    or exists (
      select 1
      from team_members tm1
      join team_members tm2 on tm1.team_id = tm2.team_id
      where tm1.user_id = auth.uid()
        and tm2.user_id = profiles.id
    )
  );

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id);

-- ============================================
-- STEP 2: Auto-create a profile row whenever someone signs up
-- ============================================

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data->>'full_name', new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================
-- STEP 3: Backfill profiles for any users who signed up
-- BEFORE this trigger existed (i.e. your test accounts so far)
-- ============================================

insert into public.profiles (id, full_name, email)
select id, raw_user_meta_data->>'full_name', email
from auth.users
where id not in (select id from public.profiles);

-- ============================================
-- STEP 4: Repoint foreign keys from auth.users to profiles,
-- so PostgREST can embed profile data in nested selects.
-- (Only safe now that every existing user has a profile row - step 3 above.)
-- ============================================

alter table team_members drop constraint team_members_user_id_fkey;
alter table team_members
  add constraint team_members_user_id_fkey
  foreign key (user_id) references profiles(id) on delete cascade;

alter table tasks drop constraint tasks_assignee_id_fkey;
alter table tasks
  add constraint tasks_assignee_id_fkey
  foreign key (assignee_id) references profiles(id) on delete set null;

alter table task_comments drop constraint task_comments_user_id_fkey;
alter table task_comments
  add constraint task_comments_user_id_fkey
  foreign key (user_id) references profiles(id) on delete cascade;