import { eq } from "drizzle-orm";
import { knowledgeItems } from "../db/schema";

type Db = any;

export interface CreateKnowledgeInput {
  title: string;
  body: string;
  sourceUrl?: string | null;
  sourceType: string;
  tags: string[];
}

export function createKnowledgeRepository(db: Db) {
  return {
    list() {
      return db.select().from(knowledgeItems).all();
    },
    get(id: string) {
      return db.select().from(knowledgeItems).where(eq(knowledgeItems.id, id)).get();
    },
    create(input: CreateKnowledgeInput) {
      const now = Date.now();
      const row = {
        id: crypto.randomUUID(),
        title: input.title,
        body: input.body,
        sourceUrl: input.sourceUrl ?? null,
        sourceType: input.sourceType,
        summary: null,
        tagsJson: JSON.stringify(input.tags),
        createdAt: now,
        updatedAt: now
      };
      db.insert(knowledgeItems).values(row).run();
      return row;
    },
    updateSummary(id: string, summary: string) {
      db.update(knowledgeItems)
        .set({ summary, updatedAt: Date.now() })
        .where(eq(knowledgeItems.id, id))
        .run();
      return this.get(id);
    }
  };
}
