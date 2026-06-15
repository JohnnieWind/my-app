import { contentManifest } from "./content";
import { knowledgeManifest } from "./knowledge";
import { projectsManifest } from "./projects";

export { contentManifest, knowledgeManifest, projectsManifest };

export const builtInModules = [
  knowledgeManifest,
  projectsManifest,
  contentManifest
] as const;
