"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getTaskDetail,
  updateTask,
  addComment,
} from "@/app/(app)/projects/[projectId]/board/task-actions";
import type { getTeamMembers } from "@/lib/supabase/team-queries";
import { toast } from "sonner";

function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

type TeamMembers = Awaited<ReturnType<typeof getTeamMembers>>;

type TaskDetailSheetProps = {
  taskId: string | null;
  onOpenChange: (open: boolean) => void;
  teamMembers: TeamMembers;
  onTaskUpdated: (
    task: NonNullable<Awaited<ReturnType<typeof getTaskDetail>>>,
  ) => void;
};

const priorityOptions = ["low", "medium", "high", "urgent"] as const;

export function TaskDetailSheet({
  taskId,
  onOpenChange,
  teamMembers,
  onTaskUpdated,
}: TaskDetailSheetProps) {
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const { data: task, isLoading } = useQuery({
    queryKey: ["task", taskId],
    queryFn: () => getTaskDetail(taskId!),
    enabled: !!taskId,
  });

  function initials(name: string | null | undefined, email: string) {
    if (name) {
      return name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
    }
    return email.slice(0, 2).toUpperCase();
  }

  async function handleFieldUpdate(fields: Parameters<typeof updateTask>[0]) {
    if (!taskId) return;
    const result = await updateTask({ taskId, ...fields });

    const refreshed = await queryClient.fetchQuery({
      queryKey: ["task", taskId],
      queryFn: () => getTaskDetail(taskId),
      staleTime: 0, // force a real network refetch, ignore cached data
    });

    if (refreshed) {
      onTaskUpdated(refreshed);
    }
    queryClient.invalidateQueries({ queryKey: ["task", taskId] });
  }

  async function handleAddComment() {
    if (!taskId || !commentText.trim()) return;
    setIsSubmittingComment(true);
    const result = await addComment({ taskId, content: commentText.trim() });
    setIsSubmittingComment(false);

    if (result.success) {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      toast.success("Comment added");
    }
  }

  return (
    <Sheet open={!!taskId} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        {isLoading || !task ? (
          <div className="p-6 text-sm text-muted-foreground">Loading...</div>
        ) : (
          <div className="flex flex-col gap-6 p-6">
            <SheetHeader className="p-0">
              <SheetTitle>
                <Input
                  key={`title-${task.id}-${task.title}`}
                  defaultValue={task.title}
                  onBlur={(e) => {
                    if (
                      e.target.value.trim() &&
                      e.target.value !== task.title
                    ) {
                      handleFieldUpdate({ title: e.target.value.trim() });
                    }
                  }}
                  className="border-none px-0 text-lg font-semibold shadow-none focus-visible:ring-0"
                />
              </SheetTitle>
            </SheetHeader>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-wide text-muted-foreground">
                  Priority
                </label>
                <Select
                  value={task.priority}
                  onValueChange={(value) =>
                    handleFieldUpdate({
                      priority: value as (typeof priorityOptions)[number],
                    })
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorityOptions.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wide text-muted-foreground">
                  Due Date
                </label>
                <Popover>
                  <PopoverTrigger
                    className={cn(
                      "mt-1 flex w-full items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-normal text-foreground shadow-xs hover:bg-accent",
                    )}
                  >
                    <CalendarIcon className="size-4" />
                    {task.due_date
                      ? new Date(task.due_date).toLocaleDateString()
                      : "No date"}
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={
                        task.due_date ? new Date(task.due_date) : undefined
                      }
                      onSelect={(date) =>
                        handleFieldUpdate({
                          dueDate: date ? toLocalDateString(date) : null,
                        })
                      }
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground">
                Assignee
              </label>
              <Select
                value={task.assignee_id ?? "unassigned"}
                onValueChange={(value) =>
                  handleFieldUpdate({
                    assigneeId: value === "unassigned" ? null : value,
                  })
                }
              >
                <SelectTrigger className="mt-1 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {teamMembers.map((member) => (
                    <SelectItem key={member.user_id} value={member.user_id}>
                      {member.profiles?.full_name ?? member.profiles?.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground">
                Description
              </label>
              <Textarea
                defaultValue={task.description ?? ""}
                placeholder="Add a description..."
                className="mt-1"
                rows={4}
                onBlur={(e) => {
                  if (e.target.value !== (task.description ?? "")) {
                    handleFieldUpdate({ description: e.target.value || null });
                  }
                }}
              />
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">
                Comments ({task.task_comments?.length ?? 0})
              </h3>
              <div className="flex flex-col gap-3">
                {task.task_comments?.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <Avatar className="size-7">
                      <AvatarFallback className="text-xs">
                        {initials(
                          comment.author?.full_name,
                          comment.author?.id ?? "",
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 rounded-lg bg-muted p-2.5 text-sm">
                      <p className="font-medium text-foreground">
                        {comment.author?.full_name ?? "Unknown"}
                      </p>
                      <p className="mt-0.5 text-muted-foreground">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex gap-2">
                <Input
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddComment();
                  }}
                />
                <Button
                  onClick={handleAddComment}
                  disabled={isSubmittingComment || !commentText.trim()}
                >
                  Post
                </Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
