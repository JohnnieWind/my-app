import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppDatabase } from "../db/client";
import { createContentRepository } from "../repositories/content-repository";

const createContentSchema = z.object({
  title: z.string().min(1),
  contentType: z.string().min(1),
  body: z.string().default(""),
  status: z.string().min(1).default("draft"),
  linkedKnowledgeId: z.string().nullable().optional(),
  linkedProjectId: z.string().nullable().optional()
});

export function registerContentRoutes(app: FastifyInstance, db: AppDatabase) {
  const repo = createContentRepository(db);

  app.get("/api/content", async () => ({ drafts: repo.list() }));

  app.post("/api/content", async (request, reply) => {
    const parsed = createContentSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: "Invalid content draft", details: parsed.error.flatten() });
    }

    const draft = repo.create(parsed.data);
    return reply.code(201).send({ draft });
  });
}
