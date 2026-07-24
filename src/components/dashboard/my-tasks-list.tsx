import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { getMyTasks } from "@/lib/supabase/dashboard-queries";

type Tasks = Awaited<ReturnType<typeof getMyTasks>>;

const priorityStyles: Record<string, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-secondary text-secondary-foreground",
  high: "bg-orange-100 text-orange-700",
  urgent: "bg-destructive/10 text-destructive",
};

export function MyTasksList({ tasks }: { tasks: Tasks }) {
  if (tasks.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        You have no tasks assigned right now.
      </p>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-border">
      {tasks.map((task) => (
        <Link
          key={task.id}
          href={`/projects/${task.project_id}`}
          className="flex items-center justify-between py-3 hover:bg-accent -mx-2 px-2 rounded-md"
        >
          <div>
            <p className="text-sm font-medium text-foreground">{task.title}</p>
            <p className="text-xs text-muted-foreground">
              {task.projects?.name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={priorityStyles[task.priority]}>
              {task.priority}
            </Badge>
            {task.due_date && (
              <span className="text-xs text-muted-foreground">
                {new Date(task.due_date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}
