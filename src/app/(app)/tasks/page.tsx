import { getCurrentUserTeam } from "@/lib/supabase/queries";
import {
  getFilteredTasks,
  type TaskFilters,
} from "@/lib/supabase/task-list-queries";
import { TaskFilters as TaskFiltersBar } from "@/components/tasks/task-filters";
import { TaskListItem } from "@/components/tasks/task-list-item";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; priority?: string; due?: string }>;
}) {
  const params = await searchParams;
  const membership = await getCurrentUserTeam();

  const filters: TaskFilters = {
    status: params.status,
    priority: params.priority,
    due: params.due as TaskFilters["due"],
  };

  const tasks = membership
    ? await getFilteredTasks(membership.team_id, filters)
    : [];

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold text-foreground">All Tasks</h1>
      <p className="text-muted-foreground mt-1">
        Every task across your workspace, filterable by status, priority, and
        due date.
      </p>

      <div className="mt-6">
        <TaskFiltersBar />
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-12 text-center">
            <p className="text-muted-foreground">
              No tasks match these filters.
            </p>
          </div>
        ) : (
          tasks.map((task) => <TaskListItem key={task.id} task={task} />)
        )}
      </div>
    </main>
  );
}
