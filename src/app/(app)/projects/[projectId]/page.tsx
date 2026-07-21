import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateBoard } from "@/lib/supabase/board-queries";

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
          <div className="flex gap-4 overflow-x-auto pb-4">
            {board.columns
              ?.sort((a, b) => a.position - b.position)
              .map((column) => (
                <div
                  key={column.id}
                  className="w-72 shrink-0 rounded-xl border border-border bg-card p-3"
                >
                  <div className="flex items-center justify-between px-1 mb-3">
                    <h3 className="text-sm font-semibold text-foreground">
                      {column.name}
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {column.tasks?.length ?? 0}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {column.tasks
                      ?.sort((a, b) => a.position - b.position)
                      .map((task) => (
                        <div
                          key={task.id}
                          className="rounded-lg border border-border bg-background p-3 text-sm text-foreground"
                        >
                          {task.title}
                        </div>
                      ))}
                    {(!column.tasks || column.tasks.length === 0) && (
                      <p className="text-xs text-muted-foreground px-1 py-2">
                        No tasks yet.
                      </p>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </main>
  );
}
