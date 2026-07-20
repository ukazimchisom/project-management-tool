import { createClient } from "@/lib/supabase/server";

export async function getCurrentUserTeam() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("team_members")
    .select("team_id, role, teams(id, name, created_by)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;

  return data;
}

export async function getTeamProjects(teamId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("team_id", teamId)
    .eq("is_archived", false)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getTeamProjects error:", error.message);
    return [];
  }

  return data;
}
