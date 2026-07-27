"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import type { Database } from "@/lib/database.types";

type TaskUpdate = Database["public"]["Tables"]["tasks"]["Update"];

const createTaskSchema = z.object({
  columnId: z.string().uuid(),
  projectId: z.string().uuid(),
  title: z.string().min(1, "Task title is required").max(200),
});

export async function createTask(formData: {
  columnId: string;
  projectId: string;
  title: string;
}) {
  const parsed = createTaskSchema.safeParse(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid task data" };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in." };
  }

  const { count } = await supabase
    .from("tasks")
    .select("*", { count: "exact", head: true })
    .eq("column_id", parsed.data.columnId);

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      column_id: parsed.data.columnId,
      project_id: parsed.data.projectId,
      title: parsed.data.title,
      position: count ?? 0,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  return { success: true, task: data };
}

const moveTaskSchema = z.object({
  taskId: z.string().uuid(),
  newColumnId: z.string().uuid(),
  newPosition: z.number().int().min(0),
});

/**
 * Moves a task to a new column and/or position. Called after a drag-and-drop
 * operation completes. The client has already updated its UI optimistically —
 * this just persists the final state to the database.
 */
export async function moveTask(formData: {
  taskId: string;
  newColumnId: string;
  newPosition: number;
}) {
  const parsed = moveTaskSchema.safeParse(formData);

  if (!parsed.success) {
    return { error: "Invalid move data" };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("tasks")
    .update({
      column_id: parsed.data.newColumnId,
      position: parsed.data.newPosition,
    })
    .eq("id", parsed.data.taskId);

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

const reorderColumnSchema = z.object({
  updates: z.array(
    z.object({
      taskId: z.string().uuid(),
      position: z.number().int().min(0),
    }),
  ),
});

/**
 * Batch-updates positions for every task in a column after a reorder.
 * We recalculate ALL positions in the affected column(s) rather than
 * trying to cleverly shift only the affected rows — simpler, and safe
 * against edge cases (e.g. two people reordering at once).
 */
export async function reorderTasks(formData: {
  updates: { taskId: string; position: number }[];
}) {
  const parsed = reorderColumnSchema.safeParse(formData);

  if (!parsed.success) {
    return { error: "Invalid reorder data" };
  }

  const supabase = await createClient();

  const updatePromises = parsed.data.updates.map(({ taskId, position }) =>
    supabase.from("tasks").update({ position }).eq("id", taskId),
  );

  const results = await Promise.all(updatePromises);
  const firstError = results.find((r) => r.error)?.error;

  if (firstError) {
    return { error: firstError.message };
  }

  return { success: true };
}

export async function getTaskDetail(taskId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tasks")
    .select(
      `
      *,
      assignee:profiles!tasks_assignee_id_fkey ( id, full_name, email, avatar_url ),
      task_comments (
        id,
        content,
        created_at,
        user_id,
        author:profiles ( id, full_name, avatar_url )
      )
    `,
    )
    .eq("id", taskId)
    .order("created_at", { referencedTable: "task_comments", ascending: true })
    .single();

  if (error) {
    console.error("getTaskDetail error:", error.message);
    return null;
  }

  return data;
}

const updateTaskSchema = z.object({
  taskId: z.string().uuid(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  assigneeId: z.string().uuid().nullable().optional(),
  dueDate: z.string().nullable().optional(),
});

export async function updateTask(formData: {
  taskId: string;
  title?: string;
  description?: string | null;
  priority?: "low" | "medium" | "high" | "urgent";
  assigneeId?: string | null;
  dueDate?: string | null;
}) {
  const parsed = updateTaskSchema.safeParse(formData);

  if (!parsed.success) {
    return { error: "Invalid task update data" };
  }

  const supabase = await createClient();
  const { taskId, ...rest } = parsed.data;

  const updatePayload: TaskUpdate = {};
  if (rest.title !== undefined) updatePayload.title = rest.title;
  if (rest.description !== undefined)
    updatePayload.description = rest.description;
  if (rest.priority !== undefined) updatePayload.priority = rest.priority;
  if (rest.assigneeId !== undefined)
    updatePayload.assignee_id = rest.assigneeId;
  if (rest.dueDate !== undefined) updatePayload.due_date = rest.dueDate;

  const { data, error } = await supabase
    .from("tasks")
    .update(updatePayload)
    .eq("id", taskId)
    .select();

  if (error) {
    return { error: error.message };
  }

  if (!data || data.length === 0) {
    return { error: "Update did not affect any rows — check permissions." };
  }

  return { success: true };
}

const addCommentSchema = z.object({
  taskId: z.string().uuid(),
  content: z.string().min(1, "Comment cannot be empty").max(1000),
});

export async function addComment(formData: {
  taskId: string;
  content: string;
}) {
  const parsed = addCommentSchema.safeParse(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid comment" };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in." };
  }

  const { data, error } = await supabase
    .from("task_comments")
    .insert({
      task_id: parsed.data.taskId,
      user_id: user.id,
      content: parsed.data.content,
    })
    .select("*, author:profiles(id, full_name, avatar_url)")
    .single();

  if (error) {
    return { error: error.message };
  }

  return { success: true, comment: data };
}
