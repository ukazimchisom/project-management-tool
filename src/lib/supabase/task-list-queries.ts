import { createClient } from "@/lib/supabase/server";

export type TaskFilters = {
  status?: string; // column name, e.g. "To Do"
  priority?: string; // low | medium | high | urgent
  due?: "overdue" | "today" | "upcoming";
};

export async function getFilteredTasks(teamId: string, filters: TaskFilters) {
  const supabase = await createClient();

  let query = supabase
    .from("tasks")
    .select(
      `
      id,
      title,
      priority,
      due_date,
      project_id,
      column_id,
      projects!inner ( id, name, team_id ),
      columns!inner ( name )
    `,
    )
    .eq("projects.team_id", teamId);

  if (filters.status) {
    query = query.eq("columns.name", filters.status);
  }

  if (filters.priority) {
    query = query.eq(
      "priority",
      filters.priority as "low" | "medium" | "high" | "urgent",
    );
  }

  if (filters.due) {
    const today = new Date().toISOString().split("T")[0];
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

    if (filters.due === "overdue") {
      query = query.lt("due_date", today);
    } else if (filters.due === "today") {
      query = query.eq("due_date", today);
    } else if (filters.due === "upcoming") {
      query = query.gt("due_date", today).lte("due_date", nextWeek);
    }
  }

  const { data, error } = await query
    .order("due_date", { ascending: true, nullsFirst: false })
    .limit(100);

  if (error) {
    console.error("getFilteredTasks error:", error.message);
    return [];
  }

  return data;
}
