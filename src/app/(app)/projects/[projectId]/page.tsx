import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold text-foreground">{project.name}</h1>
      <p className="text-muted-foreground mt-2">
        {project.description || "No description yet."}
      </p>
      <div className="mt-8 rounded-xl border border-dashed border-border p-12 text-center">
        <p className="text-muted-foreground">
          Kanban board coming in a future step.
        </p>
      </div>
    </main>
  );
}
