import { z } from "zod";
import { contextObjectSchema } from "./context";
import { actionIdSchema } from "./manifest";

export const aiCommandRequestSchema = z.object({
  input: z.string().min(1),
  context: contextObjectSchema.optional()
});

export const aiCommandResultSchema = z.object({
  actionId: actionIdSchema,
  title: z.string().min(1),
  preview: z.string().min(1),
  persistable: z.boolean(),
  targetType: z.enum(["knowledge", "project", "task", "contentDraft", "none"]),
  metadata: z.record(z.string(), z.unknown()).default({})
});

export type AICommandRequest = z.infer<typeof aiCommandRequestSchema>;
export type AICommandResult = z.infer<typeof aiCommandResultSchema>;
