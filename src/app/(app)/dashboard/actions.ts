"use server";

import { createClient } from "@/lib/supabase/server";

export async function searchTasks(teamId: string, query: string) {
  if (!query.trim()) return [];

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tasks")
    .select(
      `
      id,
      title,
      project_id,
      projects!inner ( id, name, team_id )
    `,
    )
    .eq("projects.team_id", teamId)
    .ilike("title", `%${query.trim()}%`)
    .limit(10);

  if (error) {
    console.error("searchTasks error:", error.message);
    return [];
  }

  return data;
}
