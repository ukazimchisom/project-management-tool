"use client";

import { useState } from "react";
import Link from "next/link";
import { MoreVertical, Pencil, Archive, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { Tables } from "@/lib/database.types";
import { EditProjectDialog } from "./edit-project-dialog";
import { archiveProject, deleteProject } from "@/app/(app)/projects/actions";

type Project = Tables<"projects">;

export function ProjectCard({ project }: { project: Project }) {
  const [editOpen, setEditOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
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
          <div className="flex items-center gap-2">
            <Badge variant="outline">Active</Badge>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="icon" className="size-7">
                    <MoreVertical className="size-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setEditOpen(true)}>
                  <Pencil className="size-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setArchiveOpen(true)}>
                  <Archive className="size-4" />
                  Archive
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="size-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <Link href={`/projects/${project.id}`}>
          <CardContent>
            <CardTitle className="text-base">{project.name}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
              {project.description || "No description yet."}
            </p>
          </CardContent>
        </Link>
      </Card>

      <EditProjectDialog
        project={project}
        open={editOpen}
        onOpenChange={setEditOpen}
      />

      <ConfirmDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title="Archive this project?"
        description={`"${project.name}" will be hidden from your active projects list. You can restore it later from archived projects.`}
        confirmLabel="Archive"
        onConfirm={() => archiveProject(project.id)}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this project permanently?"
        description={`This will permanently delete "${project.name}" and all its boards, tasks, and comments. This cannot be undone.`}
        confirmLabel="Delete permanently"
        variant="destructive"
        onConfirm={() => deleteProject(project.id)}
      />
    </>
  );
}
