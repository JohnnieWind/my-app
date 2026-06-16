import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "../shell/AppShell";
import { AppsPage } from "../modules/apps/AppsPage";
import { ContentPage } from "../modules/content/ContentPage";
import { DashboardPage } from "../modules/dashboard/DashboardPage";
import { KnowledgePage } from "../modules/knowledge/KnowledgePage";
import { ProjectsPage } from "../modules/projects/ProjectsPage";
import { SettingsPage } from "../modules/settings/SettingsPage";

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: "/", element: <DashboardPage /> },
      { path: "/knowledge", element: <KnowledgePage /> },
      { path: "/projects", element: <ProjectsPage /> },
      { path: "/content", element: <ContentPage /> },
      { path: "/apps", element: <AppsPage /> },
      { path: "/settings", element: <SettingsPage /> }
    ]
  }
]);
