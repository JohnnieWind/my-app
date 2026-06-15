import { eq } from "drizzle-orm";
import type { AppDatabase } from "../db/client";
import { knowledgeItems } from "../db/schema";

export interface CreateKnowledgeInput {
  title: string;
  body: string;
  sourceUrl?: string | null;
  sourceType: string;
  tags: string[];
}

type KnowledgeRow = typeof knowledgeItems.$inferSelect;

export interface KnowledgeItem {
  id: string;
  title: string;
  body: string;
  sourceUrl: string | null;
  sourceType: string;
  summary: string | null;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

function toKnowledgeItem(row: KnowledgeRow): KnowledgeItem {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    sourceUrl: row.sourceUrl,
    sourceType: row.sourceType,
    summary: row.summary,
    tags: JSON.parse(row.tagsJson) as string[],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

export function createKnowledgeRepository(db: AppDatabase) {
  return {
    list() {
      return db.select().from(knowledgeItems).all().map(toKnowledgeItem);
    },
    get(id: string) {
      const row = db.select().from(knowledgeItems).where(eq(knowledgeItems.id, id)).get();
      return row ? toKnowledgeItem(row) : undefined;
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
      return toKnowledgeItem(row);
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
