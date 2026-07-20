"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserTeam } from "@/lib/supabase/queries";
import { createProjectSchema } from "@/lib/validations/project";

export async function createProject(formData: {
  name: string;
  description?: string;
  color: string;
}) {
  const parsed = createProjectSchema.safeParse(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid project data" };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in." };
  }

  // IMPORTANT: team_id comes from the server-verified session lookup,
  // never from client input — a malicious client could otherwise pass
  // any team_id and attempt to create projects in a team they don't belong to.
  const membership = await getCurrentUserTeam();

  if (!membership) {
    return { error: "No workspace found for this account." };
  }

  const { error } = await supabase.from("projects").insert({
    team_id: membership.team_id,
    name: parsed.data.name,
    description: parsed.data.description || null,
    color: parsed.data.color,
    created_by: user.id,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/projects");
  return { success: true };
}

export async function updateProject(
  projectId: string,
  formData: { name: string; description?: string; color: string },
) {
  const parsed = createProjectSchema.safeParse(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid project data" };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("projects")
    .update({
      name: parsed.data.name,
      description: parsed.data.description || null,
      color: parsed.data.color,
    })
    .eq("id", projectId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/projects");
  return { success: true };
}

export async function archiveProject(projectId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("projects")
    .update({ is_archived: true })
    .eq("id", projectId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/projects");
  return { success: true };
}

export async function deleteProject(projectId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/projects");
  return { success: true };
}
