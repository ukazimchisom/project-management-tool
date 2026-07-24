import { createClient } from "@/lib/supabase/server";

export async function getDashboardStats(teamId: string, userId: string) {
  const supabase = await createClient();

  const today = new Date().toISOString().split("T")[0];
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const [
    { count: totalProjects },
    { count: totalTasks },
    { count: completedTasks },
    { count: overdueTasks },
    { count: todayTasks },
    { count: upcomingTasks },
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("*", { count: "exact", head: true })
      .eq("team_id", teamId)
      .eq("is_archived", false),

    supabase
      .from("tasks")
      .select("*, projects!inner(team_id)", { count: "exact", head: true })
      .eq("projects.team_id", teamId),

    supabase
      .from("tasks")
      .select("*, projects!inner(team_id), columns!inner(name)", {
        count: "exact",
        head: true,
      })
      .eq("projects.team_id", teamId)
      .ilike("columns.name", "done"),

    supabase
      .from("tasks")
      .select("*, projects!inner(team_id)", { count: "exact", head: true })
      .eq("projects.team_id", teamId)
      .lt("due_date", today),

    supabase
      .from("tasks")
      .select("*, projects!inner(team_id)", { count: "exact", head: true })
      .eq("projects.team_id", teamId)
      .eq("due_date", today),

    supabase
      .from("tasks")
      .select("*, projects!inner(team_id)", { count: "exact", head: true })
      .eq("projects.team_id", teamId)
      .gt("due_date", today)
      .lte("due_date", nextWeek),
  ]);

  return {
    totalProjects: totalProjects ?? 0,
    totalTasks: totalTasks ?? 0,
    completedTasks: completedTasks ?? 0,
    overdueTasks: overdueTasks ?? 0,
    todayTasks: todayTasks ?? 0,
    upcomingTasks: upcomingTasks ?? 0,
  };
}

export async function getMyTasks(userId: string, teamId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tasks")
    .select(
      `
      id,
      title,
      priority,
      due_date,
      project_id,
      projects!inner ( id, name, team_id )
    `,
    )
    .eq("assignee_id", userId)
    .eq("projects.team_id", teamId)
    .order("due_date", { ascending: true, nullsFirst: false })
    .limit(6);

  if (error) {
    console.error("getMyTasks error:", error.message);
    return [];
  }

  return data;
}
