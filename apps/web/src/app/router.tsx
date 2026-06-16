import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "../shell/AppShell";

const pages = [
  { path: "/", title: "Dashboard" },
  { path: "/knowledge", title: "Knowledge" },
  { path: "/projects", title: "Projects" },
  { path: "/content", title: "Content" },
  { path: "/apps", title: "Apps" },
  { path: "/settings", title: "Settings" }
];

function PlaceholderPage({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-semibold text-slate-950">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        This workspace area is ready for the next task.
      </p>
    </section>
  );
}

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: pages.map(({ path, title }) => ({
      path,
      element: <PlaceholderPage title={title} />
    }))
  }
]);
