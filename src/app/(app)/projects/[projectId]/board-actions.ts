"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const createColumnSchema = z.object({
  boardId: z.string().uuid(),
  name: z.string().min(1, "Column name is required").max(40),
});

export async function createColumn(formData: {
  boardId: string;
  name: string;
}) {
  const parsed = createColumnSchema.safeParse(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid column data" };
  }

  const supabase = await createClient();

  // Determine next position: count existing columns on this board.
  const { count } = await supabase
    .from("columns")
    .select("*", { count: "exact", head: true })
    .eq("board_id", parsed.data.boardId);

  const { error } = await supabase.from("columns").insert({
    board_id: parsed.data.boardId,
    name: parsed.data.name,
    position: count ?? 0,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/projects", "layout");
  return { success: true };
}
