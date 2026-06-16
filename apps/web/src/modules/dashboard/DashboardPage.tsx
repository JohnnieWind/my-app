import { useWorkbenchStore } from "../../stores/workbench-store";

const columns = [
  {
    title: "Recent knowledge",
    items: ["Capture notes", "Summarize sources", "Tag reusable context"]
  },
  {
    title: "Active projects",
    items: ["Shape goals", "Track next tasks", "Keep status visible"]
  },
  {
    title: "Drafts",
    items: ["Turn context into outlines", "Review article drafts", "Prepare publishable work"]
  }
];

export function DashboardPage() {
  const openCommand = useWorkbenchStore((state) => state.openCommand);

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Knowledge to projects to content
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal text-slate-950">
              AI Workbench
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              A focused place to collect useful context, turn it into project
              momentum, and draft content from the work already in motion.
            </p>
          </div>
          <button
            type="button"
            onClick={openCommand}
            className="inline-flex w-full items-center justify-center rounded-md bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 sm:w-auto"
          >
            Ask AI
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {columns.map((column) => (
          <section
            key={column.title}
            className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-sm font-semibold text-slate-950">
              {column.title}
            </h2>
            <ul className="mt-4 space-y-3">
              {column.items.map((item) => (
                <li
                  key={item}
                  className="border-t border-slate-100 pt-3 text-sm text-slate-600 first:border-t-0 first:pt-0"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
