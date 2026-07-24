import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "lucide-react";
import type { getFilteredTasks } from "@/lib/supabase/task-list-queries";

type Task = Awaited<ReturnType<typeof getFilteredTasks>>[number];

const priorityStyles: Record<string, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-secondary text-secondary-foreground",
  high: "bg-orange-100 text-orange-700",
  urgent: "bg-destructive/10 text-destructive",
};

export function TaskListItem({ task }: { task: Task }) {
  return (
    <Link
      href={`/projects/${task.project_id}`}
      className="flex items-center justify-between rounded-lg border border-border bg-card p-4 hover:border-foreground/30 transition-colors"
    >
      <div>
        <p className="font-medium text-foreground">{task.title}</p>
        <p className="text-sm text-muted-foreground">
          {task.projects?.name} · {task.columns?.name}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Badge className={priorityStyles[task.priority]}>{task.priority}</Badge>
        {task.due_date && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="size-3" />
            {new Date(task.due_date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </span>
        )}
      </div>
    </Link>
  );
}
