import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(240).optional().default("")
});

export const inviteWorkspaceMemberSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  role: z.enum(["admin", "member"]).optional().default("member")
});
