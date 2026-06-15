import { eq } from "drizzle-orm";
import type { AppDatabase } from "../db/client";
import { projects, tasks } from "../db/schema";

export interface CreateProjectInput {
  name: string;
  goal: string;
  status: string;
  priority: string;
}

export interface CreateTaskInput {
  projectId: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate?: number | null;
}

export function createProjectRepository(db: AppDatabase) {
  return {
    listProjects() {
      return db.select().from(projects).all();
    },
    getProject(id: string) {
      return db.select().from(projects).where(eq(projects.id, id)).get();
    },
    createProject(input: CreateProjectInput) {
      const now = Date.now();
      const row = {
        id: crypto.randomUUID(),
        name: input.name,
        goal: input.goal,
        status: input.status,
        priority: input.priority,
        createdAt: now,
        updatedAt: now
      };
      db.insert(projects).values(row).run();
      return row;
    },
    listTasks(projectId: string) {
      return db.select().from(tasks).where(eq(tasks.projectId, projectId)).all();
    },
    createTask(input: CreateTaskInput) {
      const now = Date.now();
      const row = {
        id: crypto.randomUUID(),
        projectId: input.projectId,
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        dueDate: input.dueDate ?? null,
        createdAt: now,
        updatedAt: now
      };
      db.insert(tasks).values(row).run();
      return row;
    }
  };
}
