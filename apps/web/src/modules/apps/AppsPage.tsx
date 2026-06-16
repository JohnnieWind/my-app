import { useApps } from "../../api/hooks";
import { DataErrorState } from "../../components/DataErrorState";
import { DataEmptyState } from "../../components/DataEmptyState";

type AIAction = {
  id?: unknown;
};

type AppModule = {
  id?: unknown;
  name?: unknown;
  description?: unknown;
  aiActions?: unknown;
};

function asModules(value: unknown): AppModule[] {
  return Array.isArray(value) ? (value as AppModule[]) : [];
}

function asActions(value: unknown): AIAction[] {
  return Array.isArray(value) ? (value as AIAction[]) : [];
}

function displayText(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value : fallback;
}

export function AppsPage() {
  const appsQuery = useApps();
  const modules = asModules(appsQuery.data?.modules);

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-950">Apps</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Installed workbench modules and the AI actions they expose.
        </p>
      </header>

      {appsQuery.isError ? (
        <DataErrorState
          title="Unable to load apps"
          description="Check that the API server is running, then refresh this page."
        />
      ) : appsQuery.isLoading ? (
        <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-600">
          Loading apps...
        </p>
      ) : modules.length === 0 ? (
        <DataEmptyState
          title="No apps available"
          description="Workbench modules will appear here once the server returns them."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {modules.map((module, index) => {
            const id = displayText(module.id, `module-${index + 1}`);
            const name = displayText(module.name, id);
            const description = displayText(module.description, "");
            const actions = asActions(module.aiActions);

            return (
              <article
                key={id}
                className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-1">
                  <h2 className="break-words text-base font-semibold text-slate-950">
                    {name}
                  </h2>
                  <p className="break-words text-xs font-medium uppercase text-slate-500">
                    {id}
                  </p>
                  {description ? (
                    <p className="mt-2 break-words text-sm leading-6 text-slate-600">
                      {description}
                    </p>
                  ) : null}
                </div>

                {actions.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {actions.map((action, actionIndex) => (
                      <span
                        key={`${id}-${displayText(action.id, String(actionIndex))}`}
                        className="max-w-full break-words rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {displayText(action.id, "unnamed action")}
                      </span>
                    ))}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
