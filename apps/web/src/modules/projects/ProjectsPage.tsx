import { type FormEvent, useState } from "react";
import { useCreateProject, useProjects } from "../../api/hooks";
import { DataErrorState } from "../../components/DataErrorState";
import { DataEmptyState } from "../../components/DataEmptyState";

type Project = {
  id?: unknown;
  name?: unknown;
  goal?: unknown;
  status?: unknown;
};

function asProjects(value: unknown): Project[] {
  return Array.isArray(value) ? (value as Project[]) : [];
}

function displayText(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

export function ProjectsPage() {
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const projectsQuery = useProjects();
  const createProject = useCreateProject();
  const projects = asProjects(projectsQuery.data?.projects);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await createProject.mutateAsync({
      name,
      goal,
      status: "active",
      priority: "medium"
    });
    setName("");
    setGoal("");
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,360px)_1fr]">
      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h1 className="text-2xl font-semibold text-slate-950">Projects</h1>
        <div className="mt-5 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              required
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Goal
            <textarea
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
              className="mt-2 min-h-32 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              required
            />
          </label>
        </div>
        {createProject.isError ? (
          <div className="mt-4">
            <DataErrorState
              title="Unable to create project"
              description="Check the required fields and try again."
            />
          </div>
        ) : null}
        <button
          type="submit"
          disabled={createProject.isPending}
          className="mt-5 inline-flex w-full items-center justify-center rounded-md bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {createProject.isPending ? "Creating..." : "Create project"}
        </button>
      </form>

      <div className="min-w-0">
        {projectsQuery.isError ? (
          <DataErrorState
            title="Unable to load projects"
            description="Check that the API server is running, then refresh this page."
          />
        ) : projectsQuery.isLoading ? (
          <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-600">
            Loading projects...
          </p>
        ) : projects.length === 0 ? (
          <DataEmptyState
            title="No projects yet"
            description="Create a project to connect goals with tasks and source knowledge."
          />
        ) : (
          <div className="space-y-3">
            {projects.map((project, index) => (
              <article
                key={displayText(project.id, `project-${index}`)}
                className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <h2 className="break-words text-base font-semibold text-slate-950">
                    {displayText(project.name, "Untitled project")}
                  </h2>
                  <span className="max-w-full break-words rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {displayText(project.status, "unknown")}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                  {displayText(project.goal, "No goal")}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
