import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Tables } from "@/lib/database.types";

export function ProjectCard({ project }: { project: Tables<"projects"> }) {
  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="hover:border-foreground/30 transition-colors">
        <CardHeader className="flex-row items-start justify-between space-y-0">
          <div
            className="flex size-10 items-center justify-center rounded-lg"
            style={{ backgroundColor: project.color }}
          >
            <span className="text-sm font-bold text-white">
              {project.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <Badge variant="outline">Active</Badge>
        </CardHeader>
        <CardContent>
          <CardTitle className="text-base">{project.name}</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
            {project.description || "No description yet."}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
