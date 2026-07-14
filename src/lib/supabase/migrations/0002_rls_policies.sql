-- ============================================
-- ENABLE RLS ON ALL TABLES (deny-by-default)
-- ============================================

alter table teams enable row level security;
alter table team_members enable row level security;
alter table projects enable row level security;
alter table boards enable row level security;
alter table columns enable row level security;
alter table tasks enable row level security;
alter table task_comments enable row level security;

-- ============================================
-- HELPER FUNCTION: is this user a member of this team?
-- SECURITY DEFINER bypasses RLS *inside this function only*,
-- preventing infinite recursion when policies check membership.
-- ============================================

create or replace function is_team_member(_team_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from team_members
    where team_id = _team_id
      and user_id = auth.uid()
  );
$$;

-- ============================================
-- TEAMS policies
-- ============================================

create policy "Members can view their teams"
  on teams for select
  using (is_team_member(id));

create policy "Authenticated users can create teams"
  on teams for insert
  with check (auth.uid() = created_by);

create policy "Team admins can update their team"
  on teams for update
  using (
    exists (
      select 1 from team_members
      where team_id = teams.id
        and user_id = auth.uid()
        and role = 'admin'
    )
  );

-- ============================================
-- TEAM_MEMBERS policies
-- ============================================

create policy "Members can view team membership"
  on team_members for select
  using (is_team_member(team_id));

create policy "Admins can add team members"
  on team_members for insert
  with check (
    exists (
      select 1 from team_members tm
      where tm.team_id = team_members.team_id
        and tm.user_id = auth.uid()
        and tm.role = 'admin'
    )
    -- allow the very first member (team creator) to insert themselves
    or not exists (
      select 1 from team_members where team_id = team_members.team_id
    )
  );

create policy "Admins can remove team members"
  on team_members for delete
  using (
    exists (
      select 1 from team_members tm
      where tm.team_id = team_members.team_id
        and tm.user_id = auth.uid()
        and tm.role = 'admin'
    )
  );

-- ============================================
-- PROJECTS policies
-- ============================================

create policy "Members can view team projects"
  on projects for select
  using (is_team_member(team_id));

create policy "Members can create projects"
  on projects for insert
  with check (is_team_member(team_id));

create policy "Members can update team projects"
  on projects for update
  using (is_team_member(team_id));

create policy "Members can delete team projects"
  on projects for delete
  using (is_team_member(team_id));

-- ============================================
-- BOARDS policies
-- ============================================

create policy "Members can view boards"
  on boards for select
  using (
    exists (
      select 1 from projects
      where projects.id = boards.project_id
        and is_team_member(projects.team_id)
    )
  );

create policy "Members can create boards"
  on boards for insert
  with check (
    exists (
      select 1 from projects
      where projects.id = boards.project_id
        and is_team_member(projects.team_id)
    )
  );

create policy "Members can update boards"
  on boards for update
  using (
    exists (
      select 1 from projects
      where projects.id = boards.project_id
        and is_team_member(projects.team_id)
    )
  );

create policy "Members can delete boards"
  on boards for delete
  using (
    exists (
      select 1 from projects
      where projects.id = boards.project_id
        and is_team_member(projects.team_id)
    )
  );

-- ============================================
-- COLUMNS policies
-- ============================================

create policy "Members can view columns"
  on columns for select
  using (
    exists (
      select 1 from boards
      join projects on projects.id = boards.project_id
      where boards.id = columns.board_id
        and is_team_member(projects.team_id)
    )
  );

create policy "Members can create columns"
  on columns for insert
  with check (
    exists (
      select 1 from boards
      join projects on projects.id = boards.project_id
      where boards.id = columns.board_id
        and is_team_member(projects.team_id)
    )
  );

create policy "Members can update columns"
  on columns for update
  using (
    exists (
      select 1 from boards
      join projects on projects.id = boards.project_id
      where boards.id = columns.board_id
        and is_team_member(projects.team_id)
    )
  );

create policy "Members can delete columns"
  on columns for delete
  using (
    exists (
      select 1 from boards
      join projects on projects.id = boards.project_id
      where boards.id = columns.board_id
        and is_team_member(projects.team_id)
    )
  );

-- ============================================
-- TASKS policies
-- (uses project_id directly - remember, we denormalized this on purpose)
-- ============================================

create policy "Members can view tasks"
  on tasks for select
  using (
    exists (
      select 1 from projects
      where projects.id = tasks.project_id
        and is_team_member(projects.team_id)
    )
  );

create policy "Members can create tasks"
  on tasks for insert
  with check (
    exists (
      select 1 from projects
      where projects.id = tasks.project_id
        and is_team_member(projects.team_id)
    )
  );

create policy "Members can update tasks"
  on tasks for update
  using (
    exists (
      select 1 from projects
      where projects.id = tasks.project_id
        and is_team_member(projects.team_id)
    )
  );

create policy "Members can delete tasks"
  on tasks for delete
  using (
    exists (
      select 1 from projects
      where projects.id = tasks.project_id
        and is_team_member(projects.team_id)
    )
  );

-- ============================================
-- TASK_COMMENTS policies
-- ============================================

create policy "Members can view task comments"
  on task_comments for select
  using (
    exists (
      select 1 from tasks
      join projects on projects.id = tasks.project_id
      where tasks.id = task_comments.task_id
        and is_team_member(projects.team_id)
    )
  );

create policy "Members can create task comments"
  on task_comments for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from tasks
      join projects on projects.id = tasks.project_id
      where tasks.id = task_comments.task_id
        and is_team_member(projects.team_id)
    )
  );

create policy "Users can delete their own comments"
  on task_comments for delete
  using (auth.uid() = user_id);