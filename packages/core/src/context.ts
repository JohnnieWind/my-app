import { z } from "zod";

export const contextObjectSchema = z.object({
  type: z.enum(["knowledge", "project", "task", "contentDraft"]),
  id: z.string().min(1),
  title: z.string().optional()
});

export type ContextObject = z.infer<typeof contextObjectSchema>;
