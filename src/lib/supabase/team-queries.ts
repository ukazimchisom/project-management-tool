import { createClient } from "@/lib/supabase/server";

export async function getTeamMembers(teamId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("team_members")
    .select(
      `
      user_id,
      role,
      profiles ( id, full_name, email, avatar_url )
    `,
    )
    .eq("team_id", teamId);

  if (error) {
    console.error("getTeamMembers error:", error.message);
    return [];
  }

  return data;
}
