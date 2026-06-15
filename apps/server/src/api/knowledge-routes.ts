import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppDatabase } from "../db/client";
import { createKnowledgeRepository } from "../repositories/knowledge-repository";

const createKnowledgeSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  sourceUrl: z.string().url().optional(),
  sourceType: z.string().min(1).default("note"),
  tags: z.array(z.string()).default([])
});

export function registerKnowledgeRoutes(app: FastifyInstance, db: AppDatabase) {
  const repo = createKnowledgeRepository(db);

  app.get("/api/knowledge", async () => ({ items: repo.list() }));

  app.post("/api/knowledge", async (request, reply) => {
    const parsed = createKnowledgeSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: "Invalid knowledge item", details: parsed.error.flatten() });
    }

    const item = repo.create(parsed.data);
    return reply.code(201).send({ item });
  });
}
