export function inferActionId(input: string) {
  const normalized = input.toLowerCase();
  if (normalized.includes("summarize") || normalized.includes("summary")) {
    return "knowledge.summarize";
  }
  if (normalized.includes("task") || normalized.includes("project") || normalized.includes("break")) {
    return "projects.breakdown";
  }
  if (normalized.includes("draft") || normalized.includes("write") || normalized.includes("article")) {
    return "content.generateDraft";
  }
  return "knowledge.summarize";
}
