import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateBoard } from "@/lib/supabase/board-queries";
import { KanbanBoard } from "@/components/board/kanban-board";
import { getTeamMembers } from "@/lib/supabase/team-queries";
import { getCurrentUserTeam } from "@/lib/supabase/queries";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .single();

  if (!project) {
    notFound();
  }

  const board = await getOrCreateBoard(projectId);

  const membership = await getCurrentUserTeam();
  const teamMembers = membership
    ? await getTeamMembers(membership.team_id)
    : [];

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold text-foreground">{project.name}</h1>
      <p className="text-muted-foreground mt-2">
        {project.description || "No description yet."}
      </p>

      <div className="mt-8">
        {!board ? (
          <div className="rounded-xl border border-dashed border-border p-12 text-center">
            <p className="text-muted-foreground">
              Something went wrong creating the board. Try refreshing.
            </p>
          </div>
        ) : (
          <KanbanBoard
            projectId={projectId}
            initialColumns={(board.columns ?? [])
              .sort((a, b) => a.position - b.position)
              .map((col) => ({
                ...col,
                tasks: (col.tasks ?? []).sort(
                  (a, b) => a.position - b.position,
                ),
              }))}
            teamMembers={teamMembers}
          />
        )}
      </div>
    </main>
  );
}
