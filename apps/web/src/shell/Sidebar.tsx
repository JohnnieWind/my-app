import { NavLink } from "react-router-dom";
import {
  AppWindow,
  BookOpenText,
  FolderKanban,
  Gauge,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  Settings
} from "lucide-react";
import { useWorkbenchStore } from "../stores/workbench-store";

const navItems = [
  { to: "/", label: "Dashboard", icon: Gauge },
  { to: "/knowledge", label: "Knowledge", icon: BookOpenText },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/content", label: "Content", icon: PenLine },
  { to: "/apps", label: "Apps", icon: AppWindow },
  { to: "/settings", label: "Settings", icon: Settings }
];

export function Sidebar() {
  const sidebarCollapsed = useWorkbenchStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useWorkbenchStore((state) => state.toggleSidebar);
  const ToggleIcon = sidebarCollapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <aside
      className={[
        "flex h-screen shrink-0 flex-col border-r border-stone-200 bg-white",
        "transition-[width] duration-200 ease-out",
        sidebarCollapsed ? "w-20" : "w-64"
      ].join(" ")}
      aria-label="Primary"
    >
      <div className="flex h-16 items-center justify-between px-4">
        {!sidebarCollapsed && (
          <div>
            <p className="text-sm font-semibold text-slate-950">Workbench</p>
            <p className="text-xs text-slate-500">Personal AI OS</p>
          </div>
        )}
        <button
          type="button"
          onClick={toggleSidebar}
          className="inline-flex size-10 items-center justify-center rounded-md text-slate-500 hover:bg-stone-100 hover:text-slate-950"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ToggleIcon className="size-5" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              [
                "flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium",
                isActive
                  ? "bg-slate-950 text-white"
                  : "text-slate-600 hover:bg-stone-100 hover:text-slate-950",
                sidebarCollapsed ? "justify-center" : ""
              ].join(" ")
            }
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {!sidebarCollapsed && <span>{label}</span>}
            {sidebarCollapsed && <span className="sr-only">{label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
