import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { useWorkbenchStore } from "../stores/workbench-store";

export function AppShell() {
  const mobileSidebarOpen = useWorkbenchStore((state) => state.mobileSidebarOpen);
  const closeMobileSidebar = useWorkbenchStore(
    (state) => state.closeMobileSidebar
  );

  return (
    <div className="flex min-h-screen bg-stone-50 text-slate-950">
      <Sidebar />
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/40"
            onClick={closeMobileSidebar}
            aria-label="Close navigation menu"
          />
          <div className="relative z-10">
            <Sidebar variant="mobile" />
          </div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="min-w-0 flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
