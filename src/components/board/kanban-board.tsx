"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BoardColumn } from "./board-column";
import { TaskCard } from "./task-card";
import {
  createTask,
  moveTask,
  reorderTasks,
} from "@/app/(app)/projects/[projectId]/board/task-actions";
import type { Tables } from "@/lib/database.types";
import { TaskDetailSheet } from "./task-detail-sheet";
import type { getTeamMembers } from "@/lib/supabase/team-queries";

type Task = Tables<"tasks">;
type Column = Tables<"columns"> & { tasks: Task[] };

type KanbanBoardProps = {
  projectId: string;
  initialColumns: Column[];
  teamMembers: Awaited<ReturnType<typeof getTeamMembers>>;
};

export function KanbanBoard({
  projectId,
  initialColumns,
  teamMembers,
}: KanbanBoardProps) {
  const [columns, setColumns] = useState(initialColumns);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const queryClient = useQueryClient();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor),
  );

  const moveMutation = useMutation({
    mutationFn: moveTask,
    onError: () => {
      // Roll back to the last known-good server state.
      setColumns(initialColumns);
    },
  });

  const reorderMutation = useMutation({
    mutationFn: reorderTasks,
  });

  function findColumnByTaskId(taskId: string) {
    return columns.find((col) => col.tasks.some((t) => t.id === taskId));
  }

  function handleDragStart(event: DragStartEvent) {
    const task = columns
      .flatMap((c) => c.tasks)
      .find((t) => t.id === event.active.id);
    setActiveTask(task ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeTaskId = active.id as string;
    const overId = over.id as string;

    const sourceColumn = findColumnByTaskId(activeTaskId);
    if (!sourceColumn) return;

    // Determine the destination column: either we're hovering directly over
    // a column (empty column drop) or over another task (drop within/near it).
    const overIsColumn = columns.some((c) => c.id === overId);
    const destColumn = overIsColumn
      ? columns.find((c) => c.id === overId)!
      : (findColumnByTaskId(overId) ?? sourceColumn);

    const activeIndex = sourceColumn.tasks.findIndex(
      (t) => t.id === activeTaskId,
    );

    if (sourceColumn.id === destColumn.id) {
      // Reordering within the same column.
      const overIndex = destColumn.tasks.findIndex((t) => t.id === overId);
      if (overIndex === -1 || activeIndex === overIndex) return;

      const reordered = arrayMove(destColumn.tasks, activeIndex, overIndex);

      setColumns((prev) =>
        prev.map((c) =>
          c.id === destColumn.id ? { ...c, tasks: reordered } : c,
        ),
      );

      reorderMutation.mutate({
        updates: reordered.map((t, index) => ({
          taskId: t.id,
          position: index,
        })),
      });
    } else {
      // Moving to a different column.
      const movedTask = sourceColumn.tasks[activeIndex];
      const overIndex = overIsColumn
        ? destColumn.tasks.length
        : destColumn.tasks.findIndex((t) => t.id === overId);

      const newSourceTasks = sourceColumn.tasks.filter(
        (t) => t.id !== activeTaskId,
      );
      const newDestTasks = [
        ...destColumn.tasks.slice(0, overIndex),
        movedTask,
        ...destColumn.tasks.slice(overIndex),
      ];

      setColumns((prev) =>
        prev.map((c) => {
          if (c.id === sourceColumn.id) return { ...c, tasks: newSourceTasks };
          if (c.id === destColumn.id) return { ...c, tasks: newDestTasks };
          return c;
        }),
      );

      moveMutation.mutate({
        taskId: activeTaskId,
        newColumnId: destColumn.id,
        newPosition: overIndex,
      });

      reorderMutation.mutate({
        updates: newDestTasks.map((t, index) => ({
          taskId: t.id,
          position: index,
        })),
      });
    }
  }

  async function handleCreateTask(columnId: string, title: string) {
    const result = await createTask({ columnId, projectId, title });
    if (result.success && result.task) {
      setColumns((prev) =>
        prev.map((c) =>
          c.id === columnId ? { ...c, tasks: [...c.tasks, result.task!] } : c,
        ),
      );
    }
  }

  return (
    <>
      <DndContext
        id="kanban-board"
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex items-start gap-4 overflow-x-auto pb-4">
          {columns.map((column) => (
            <BoardColumn
              key={column.id}
              column={column}
              onCreateTask={handleCreateTask}
              onTaskClick={setSelectedTaskId}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? <TaskCard task={activeTask} /> : null}
        </DragOverlay>
      </DndContext>
      <TaskDetailSheet
        taskId={selectedTaskId}
        onOpenChange={(open) => !open && setSelectedTaskId(null)}
        teamMembers={teamMembers}
        onTaskUpdated={(updatedTask) => {
      
          setColumns((prev) => {
            const next = prev.map((col) => ({
              ...col,
              tasks: col.tasks.map((t) =>
                t.id === updatedTask.id ? { ...t, ...updatedTask } : t,
              ),
            }));
            
            return next;
          });
        }}
      />
    </>
  );
}
