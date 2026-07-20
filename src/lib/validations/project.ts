import { z } from "zod";

export const projectColors = [
  "#111111",
  "#416900",
  "#ba1a1a",
  "#444748",
  "#747878",
] as const;

export const createProjectSchema = z.object({
  name: z.string().min(2, "Project name must be at least 2 characters").max(80),
  description: z.string().max(300).optional(),
  color: z.enum(projectColors).default("#111111"),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
