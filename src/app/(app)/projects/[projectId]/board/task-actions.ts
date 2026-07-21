"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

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
