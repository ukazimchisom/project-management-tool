import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProjectCard } from "./project-card";
import type { Tables } from "@/lib/database.types";

const baseProject: Tables<"projects"> = {
  id: "proj-1",
  team_id: "team-1",
  name: "Apollo Redesign",
  description: "Overhauling the mobile app",
  color: "#111111",
  is_archived: false,
  created_by: "user-1",
  created_at: "2026-07-01T00:00:00.000Z",
  updated_at: "2026-07-01T00:00:00.000Z",
};

describe("ProjectCard", () => {
  it("renders the project name and description", async () => {
    render(<ProjectCard project={baseProject} />);
    expect(await screen.findByText("Apollo Redesign")).toBeInTheDocument();
    expect(
      await screen.findByText("Overhauling the mobile app"),
    ).toBeInTheDocument();
  });

  it("shows a fallback message when description is null", async () => {
    render(<ProjectCard project={{ ...baseProject, description: null }} />);
    expect(await screen.findByText("No description yet.")).toBeInTheDocument();
  });

  it("displays the first letter of the project name as an avatar initial", async () => {
    render(<ProjectCard project={baseProject} />);
    expect(await screen.findByText("A")).toBeInTheDocument();
  });
});
