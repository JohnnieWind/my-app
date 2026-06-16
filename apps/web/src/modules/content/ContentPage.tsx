import { type FormEvent, useState } from "react";
import {
  useContentDrafts,
  useCreateContentDraft
} from "../../api/hooks";
import { DataErrorState } from "../../components/DataErrorState";
import { DataEmptyState } from "../../components/DataEmptyState";

type ContentDraft = {
  id?: unknown;
  title?: unknown;
  body?: unknown;
  contentType?: unknown;
};

function asDrafts(value: unknown): ContentDraft[] {
  return Array.isArray(value) ? (value as ContentDraft[]) : [];
}

function displayText(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

export function ContentPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const draftsQuery = useContentDrafts();
  const createDraft = useCreateContentDraft();
  const drafts = asDrafts(draftsQuery.data?.drafts);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await createDraft.mutateAsync({
      title,
      body,
      contentType: "article",
      status: "draft"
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
        <h1 className="text-2xl font-semibold text-slate-950">Content</h1>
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
        {createDraft.isError ? (
          <div className="mt-4">
            <DataErrorState
              title="Unable to create draft"
              description="Check the required fields and try again."
            />
          </div>
        ) : null}
        <button
          type="submit"
          disabled={createDraft.isPending}
          className="mt-5 inline-flex w-full items-center justify-center rounded-md bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {createDraft.isPending ? "Creating..." : "Create draft"}
        </button>
      </form>

      <div className="min-w-0">
        {draftsQuery.isError ? (
          <DataErrorState
            title="Unable to load drafts"
            description="Check that the API server is running, then refresh this page."
          />
        ) : draftsQuery.isLoading ? (
          <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-600">
            Loading drafts...
          </p>
        ) : drafts.length === 0 ? (
          <DataEmptyState
            title="No drafts yet"
            description="Create a draft to turn project knowledge into reusable content."
          />
        ) : (
          <div className="space-y-3">
            {drafts.map((draft, index) => (
              <article
                key={displayText(draft.id, `draft-${index}`)}
                className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <h2 className="break-words text-base font-semibold text-slate-950">
                    {displayText(draft.title, "Untitled draft")}
                  </h2>
                  <span className="max-w-full break-words rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {displayText(draft.contentType, "content")}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                  {displayText(draft.body, "No body")}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
