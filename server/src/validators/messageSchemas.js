import { z } from "zod";

export const createMessageSchema = z.object({
  body: z.string().trim().max(4000).optional().default(""),
  attachmentIds: z.array(z.string()).optional().default([])
}).refine((value) => value.body || value.attachmentIds.length > 0, {
  message: "Message body or attachment is required"
});

export const updateMessageSchema = z.object({
  body: z.string().trim().min(1).max(4000)
});
