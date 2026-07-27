import { createClient } from "@/lib/supabase/server";

const DEFAULT_COLUMNS = ["To Do", "In Progress", "Review", "Done"];

/**
 * Fetches the first board for a project, including its columns and tasks,
 * fully nested and ordered by position. If no board exists yet, creates
 * one automatically with the default column set.
 */
export async function getOrCreateBoard(projectId: string) {
  const supabase = await createClient();

  const { data: existingBoard } = await supabase
    .from("boards")
    .select(
      `
      id,
      name,
      project_id,
      columns (
        id,
        board_id,
        name,
        position,
        created_at,
        tasks (
         id,
  title,
  description,
  priority,
  assignee_id,
  due_date,
  position,
  column_id,
  project_id,
  created_by,
  created_at,
  updated_at
        )
      )
    `,
    )
    .eq("project_id", projectId)
    .order("position", { referencedTable: "columns", ascending: true })
    .order("position", { referencedTable: "columns.tasks", ascending: true })
    .limit(1)
    .maybeSingle();

  if (existingBoard) {
    return existingBoard;
  }

  // No board yet — create one with default columns.
  const { data: newBoard, error: boardError } = await supabase
    .from("boards")
    .insert({ project_id: projectId, name: "Main Board" })
    .select()
    .single();

  if (boardError || !newBoard) {
    console.error("Failed to create default board:", boardError?.message);
    return null;
  }

  const columnRows = DEFAULT_COLUMNS.map((name, index) => ({
    board_id: newBoard.id,
    name,
    position: index,
  }));

  const { data: newColumns, error: columnsError } = await supabase
    .from("columns")
    .insert(columnRows)
    .select();

  if (columnsError) {
    console.error("Failed to create default columns:", columnsError.message);
  }

  return {
    ...newBoard,
    columns: (newColumns ?? []).map((col) => ({ ...col, tasks: [] })),
  };
}
