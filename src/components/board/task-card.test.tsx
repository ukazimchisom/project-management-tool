import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TaskCard } from "./task-card";
import type { Tables } from "@/lib/database.types";

// @dnd-kit's useSortable needs a DndContext ancestor to function normally;
// for isolated component tests we don't care about drag behavior, only
// rendering, so we mock it out to avoid needing a full DnD setup.
vi.mock("@dnd-kit/sortable", () => ({
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: () => {},
    transform: null,
    transition: undefined,
    isDragging: false,
  }),
}));

const baseTask: Tables<"tasks"> = {
  id: "task-1",
  column_id: "col-1",
  project_id: "proj-1",
  title: "Write documentation",
  description: null,
  priority: "high",
  assignee_id: null,
  due_date: "2026-08-01",
  position: 0,
  created_by: "user-1",
  created_at: "2026-07-01T00:00:00.000Z",
  updated_at: "2026-07-01T00:00:00.000Z",
};

describe("TaskCard", () => {
  it("renders the task title and priority badge", () => {
    render(<TaskCard task={baseTask} />);
    expect(screen.getByText("Write documentation")).toBeInTheDocument();
    expect(screen.getByText("high")).toBeInTheDocument();
  });

  it("renders the formatted due date when one is set", () => {
    render(<TaskCard task={baseTask} />);
    expect(screen.getByText("Aug 1")).toBeInTheDocument();
  });

  it("does not render a due date when due_date is null", () => {
    render(<TaskCard task={{ ...baseTask, due_date: null }} />);
    expect(screen.queryByText(/Aug/)).not.toBeInTheDocument();
  });

  it("calls onClick when the card is clicked", () => {
    const handleClick = vi.fn();
    render(<TaskCard task={baseTask} onClick={handleClick} />);
    fireEvent.click(screen.getByText("Write documentation"));
    expect(handleClick).toHaveBeenCalledOnce();
  });
});
