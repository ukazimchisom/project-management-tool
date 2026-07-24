"use client";

import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TaskCard } from "./task-card";
import type { Tables } from "@/lib/database.types";

type Task = Tables<"tasks">;
type Column = Tables<"columns"> & { tasks: Task[] };

type BoardColumnProps = {
  column: Column;
  onCreateTask: (columnId: string, title: string) => void;
  onTaskClick: (taskId: string) => void;
};

export function BoardColumn({
  column,
  onCreateTask,
  onTaskClick,
}: BoardColumnProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");

  const { setNodeRef } = useDroppable({
    id: column.id,
    data: { type: "column", column },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onCreateTask(column.id, title.trim());
    setTitle("");
    setIsAdding(false);
  }

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl border border-border bg-card p-3">
      <div className="flex items-center justify-between px-1 mb-3">
        <h3 className="text-sm font-semibold text-foreground">{column.name}</h3>
        <span className="text-xs text-muted-foreground">
          {column.tasks.length}
        </span>
      </div>

      <div ref={setNodeRef} className="flex flex-1 flex-col gap-2 min-h-4">
        <SortableContext
          items={column.tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={() => onTaskClick(task.id)}
            />
          ))}
        </SortableContext>

        {column.tasks.length === 0 && !isAdding && (
          <p className="px-1 py-2 text-xs text-muted-foreground">
            No tasks yet.
          </p>
        )}
      </div>

      {isAdding ? (
        <form onSubmit={handleSubmit} className="mt-2">
          <Input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => !title && setIsAdding(false)}
            placeholder="Task title..."
            className="mb-2"
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm">
              Add
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsAdding(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 justify-start text-muted-foreground"
          onClick={() => setIsAdding(true)}
        >
          <Plus className="size-4" />
          Add task
        </Button>
      )}
    </div>
  );
}
