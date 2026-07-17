import { z } from "zod";

export const createTeamSchema = z.object({
  name: z
    .string()
    .min(2, "Team name must be at least 2 characters")
    .max(50, "Team name must be under 50 characters"),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;
