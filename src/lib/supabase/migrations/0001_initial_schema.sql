-- ============================================
-- ENUM TYPES
-- ============================================

create type team_role as enum ('admin', 'member', 'viewer');
create type task_priority as enum ('low', 'medium', 'high', 'urgent');

-- ============================================
-- TEAMS
-- ============================================

create table teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ============================================
-- TEAM MEMBERS (join table: users <-> teams)
-- ============================================

create table team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role team_role not null default 'member',
  created_at timestamptz not null default now(),
  unique (team_id, user_id)
);

-- ============================================
-- PROJECTS
-- ============================================

create table projects (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams(id) on delete cascade,
  name text not null,
  description text,
  color text not null default '#111111',
  is_archived boolean not null default false,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================
-- BOARDS
-- ============================================

create table boards (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

-- ============================================
-- COLUMNS (e.g. "To Do", "In Progress")
-- ============================================

create table columns (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references boards(id) on delete cascade,
  name text not null,
  position integer not null,
  created_at timestamptz not null default now()
);

-- ============================================
-- TASKS
-- ============================================

create table tasks (
  id uuid primary key default gen_random_uuid(),
  column_id uuid not null references columns(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  description text,
  priority task_priority not null default 'medium',
  assignee_id uuid references auth.users(id) on delete set null,
  due_date date,
  position integer not null,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================
-- TASK COMMENTS
-- ============================================

create table task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

-- ============================================
-- INDEXES (for query performance)
-- ============================================

create index idx_team_members_user_id on team_members(user_id);
create index idx_projects_team_id on projects(team_id);
create index idx_boards_project_id on boards(project_id);
create index idx_columns_board_id on columns(board_id);
create index idx_tasks_column_id on tasks(column_id);
create index idx_tasks_assignee_id on tasks(assignee_id);
create index idx_task_comments_task_id on task_comments(task_id);