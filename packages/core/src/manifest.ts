import { z } from "zod";

export const moduleIdSchema = z.string().regex(/^[a-z][a-z0-9-]*$/);
export const actionIdSchema = z.string().regex(/^[a-z][a-z0-9-]*\.[a-z][a-zA-Z0-9]*$/);

export const moduleAiActionSchema = z.object({
  id: actionIdSchema,
  label: z.string().min(1),
  description: z.string().min(1),
  inputSchemaName: z.string().min(1)
});

export const moduleManifestSchema = z.object({
  id: moduleIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  icon: z.string().min(1),
  route: z.string().startsWith("/"),
  category: z.enum(["core", "automation", "analysis", "creative", "custom"]),
  enabledByDefault: z.boolean(),
  navigation: z.object({
    label: z.string().min(1),
    order: z.number().int().nonnegative()
  }),
  permissions: z.array(z.string()),
  dataResources: z.array(z.string()),
  aiActions: z.array(moduleAiActionSchema)
});

export type ModuleManifest = z.infer<typeof moduleManifestSchema>;
export type ModuleAiAction = z.infer<typeof moduleAiActionSchema>;
