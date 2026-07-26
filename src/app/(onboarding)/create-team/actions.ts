"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createTeamSchema } from "@/lib/validations/team";

export async function createTeam(formData: { name: string }) {
  const parsed = createTeamSchema.safeParse(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid team name" };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in to create a team." };
  }

  // Step 1: create the team
  const { data: team, error: teamError } = await supabase
    .from("teams")
    .insert({ name: parsed.data.name, created_by: user.id })
    .select()
    .single();

 

  if (teamError || !team) {
    return { error: teamError?.message ?? "Failed to create team." };
  }

  // Step 2: add the creator as an admin member of that team
  const { error: memberError } = await supabase.from("team_members").insert({
    team_id: team.id,
    user_id: user.id,
    role: "admin",
  });

 

  if (memberError) {
    return { error: memberError.message };
  }

  redirect("/dashboard");
}
