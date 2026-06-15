import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppDatabase } from "../db/client";
import { createProjectRepository } from "../repositories/project-repository";

const createProjectSchema = z.object({
  name: z.string().min(1),
  goal: z.string().min(1),
  status: z.string().min(1).default("active"),
  priority: z.string().min(1).default("medium")
});

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  status: z.string().min(1).default("todo"),
  priority: z.string().min(1).default("medium"),
  dueDate: z.number().nullable().optional()
});

export function registerProjectRoutes(app: FastifyInstance, db: AppDatabase) {
  const repo = createProjectRepository(db);

  app.get("/api/projects", async () => ({ projects: repo.listProjects() }));

  app.post("/api/projects", async (request, reply) => {
    const parsed = createProjectSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid project", details: parsed.error.flatten() });
    }

    const project = repo.createProject(parsed.data);
    return reply.code(201).send({ project });
  });

  app.get("/api/projects/:projectId/tasks", async (request) => {
    const { projectId } = request.params as { projectId: string };
    return { tasks: repo.listTasks(projectId) };
  });

  app.post("/api/projects/:projectId/tasks", async (request, reply) => {
    const { projectId } = request.params as { projectId: string };
    if (!repo.getProject(projectId)) {
      return reply.code(404).send({ error: "Project not found" });
    }

    const parsed = createTaskSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid task", details: parsed.error.flatten() });
    }

    const task = repo.createTask({ ...parsed.data, projectId });
    return reply.code(201).send({ task });
  });
}
