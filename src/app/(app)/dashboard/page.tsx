import { createClient } from "@/lib/supabase/server";
import { getCurrentUserTeam } from "@/lib/supabase/queries";
import {
  getDashboardStats,
  getMyTasks,
} from "@/lib/supabase/dashboard-queries";
import { StatCard } from "@/components/dashboard/stat-card";
import { MyTasksList } from "@/components/dashboard/my-tasks-list";
import {
  FolderKanban,
  ListChecks,
  CheckCircle2,
  AlertTriangle,
  CalendarClock,
  CalendarDays,
} from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const membership = await getCurrentUserTeam();
  const teamId = membership?.team_id;

  const [stats, myTasks] = teamId
    ? await Promise.all([
        getDashboardStats(teamId, user!.id),
        getMyTasks(user!.id, teamId),
      ])
    : [null, []];

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold text-foreground">
        Good morning, {user?.user_metadata?.full_name ?? user?.email}.
      </h1>
      <p className="text-muted-foreground mt-2">
        Here&apos;s what&apos;s happening across your workspace.
      </p>

      {stats && (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard
            label="Projects"
            value={stats.totalProjects}
            icon={FolderKanban}
          />
          <StatCard
            label="Total Tasks"
            value={stats.totalTasks}
            icon={ListChecks}
          />
          <StatCard
            label="Completed"
            value={stats.completedTasks}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            label="Overdue"
            value={stats.overdueTasks}
            icon={AlertTriangle}
            tone="warning"
          />
          <StatCard
            label="Due Today"
            value={stats.todayTasks}
            icon={CalendarClock}
          />
          <StatCard
            label="Upcoming (7d)"
            value={stats.upcomingTasks}
            icon={CalendarDays}
          />
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-foreground mb-3">My Tasks</h2>
        <div className="rounded-xl border border-border bg-card p-4">
          <MyTasksList tasks={myTasks} />
        </div>
      </div>
    </main>
  );
}
