import { eq } from "drizzle-orm";
import type { AppDatabase } from "../db/client";
import { contentDrafts } from "../db/schema";

export interface CreateContentDraftInput {
  title: string;
  contentType: string;
  body: string;
  status: string;
  linkedKnowledgeId?: string | null;
  linkedProjectId?: string | null;
}

export function createContentRepository(db: AppDatabase) {
  return {
    list() {
      return db.select().from(contentDrafts).all();
    },
    get(id: string) {
      return db.select().from(contentDrafts).where(eq(contentDrafts.id, id)).get();
    },
    create(input: CreateContentDraftInput) {
      const now = Date.now();
      const row = {
        id: crypto.randomUUID(),
        title: input.title,
        contentType: input.contentType,
        body: input.body,
        status: input.status,
        linkedKnowledgeId: input.linkedKnowledgeId ?? null,
        linkedProjectId: input.linkedProjectId ?? null,
        createdAt: now,
        updatedAt: now
      };
      db.insert(contentDrafts).values(row).run();
      return row;
    }
  };
}
