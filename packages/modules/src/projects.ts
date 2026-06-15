import type { ModuleManifest } from "@workbench/core";

export const projectsManifest: ModuleManifest = {
  id: "projects",
  name: "Projects",
  description: "Turn ideas into projects, plans, and task lists.",
  icon: "ListChecks",
  route: "/projects",
  category: "core",
  enabledByDefault: true,
  navigation: { label: "Projects", order: 20 },
  permissions: ["storage:read", "storage:write", "ai:invoke"],
  dataResources: ["projects", "tasks"],
  aiActions: [
    {
      id: "projects.breakdown",
      label: "Break down project",
      description: "Convert a goal or idea into a project plan and task list.",
      inputSchemaName: "projectBreakdownInput"
    }
  ]
};
