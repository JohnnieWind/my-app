import { type FormEvent, useState } from "react";
import {
  useCreateKnowledgeItem,
  useKnowledgeItems
} from "../../api/hooks";
import { DataErrorState } from "../../components/DataErrorState";
import { DataEmptyState } from "../../components/DataEmptyState";

type KnowledgeItem = {
  id?: unknown;
  title?: unknown;
  body?: unknown;
};

function asItems(value: unknown): KnowledgeItem[] {
  return Array.isArray(value) ? (value as KnowledgeItem[]) : [];
}

function displayText(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

export function KnowledgePage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const knowledgeQuery = useKnowledgeItems();
  const createKnowledge = useCreateKnowledgeItem();
  const items = asItems(knowledgeQuery.data?.items);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await createKnowledge.mutateAsync({
      title,
      body,
      sourceType: "note",
      tags: []
    });
    setTitle("");
    setBody("");
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,360px)_1fr]">
      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h1 className="text-2xl font-semibold text-slate-950">Knowledge</h1>
        <div className="mt-5 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              required
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Body
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              className="mt-2 min-h-36 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              required
            />
          </label>
        </div>
        {createKnowledge.isError ? (
          <div className="mt-4">
            <DataErrorState
              title="Unable to create knowledge"
              description="Check the required fields and try again."
            />
          </div>
        ) : null}
        <button
          type="submit"
          disabled={createKnowledge.isPending}
          className="mt-5 inline-flex w-full items-center justify-center rounded-md bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {createKnowledge.isPending ? "Creating..." : "Create knowledge"}
        </button>
      </form>

      <div className="min-w-0">
        {knowledgeQuery.isError ? (
          <DataErrorState
            title="Unable to load knowledge"
            description="Check that the API server is running, then refresh this page."
          />
        ) : knowledgeQuery.isLoading ? (
          <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-600">
            Loading knowledge...
          </p>
        ) : items.length === 0 ? (
          <DataEmptyState
            title="No knowledge yet"
            description="Create a note to make it available for projects and content drafts."
          />
        ) : (
          <div className="space-y-3">
            {items.map((item, index) => (
              <article
                key={displayText(item.id, `knowledge-${index}`)}
                className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h2 className="break-words text-base font-semibold text-slate-950">
                  {displayText(item.title, "Untitled knowledge")}
                </h2>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                  {displayText(item.body, "No body")}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
