import { NavLink } from "react-router-dom";
import {
  AppWindow,
  BookOpenText,
  X,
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

type SidebarProps = {
  variant?: "desktop" | "mobile";
};

export function Sidebar({ variant = "desktop" }: SidebarProps) {
  const sidebarCollapsed = useWorkbenchStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useWorkbenchStore((state) => state.toggleSidebar);
  const closeMobileSidebar = useWorkbenchStore(
    (state) => state.closeMobileSidebar
  );
  const collapsed = variant === "desktop" && sidebarCollapsed;
  const ToggleIcon = sidebarCollapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <aside
      className={[
        "flex h-screen shrink-0 flex-col border-r border-stone-200 bg-white",
        variant === "desktop"
          ? "hidden transition-[width] duration-200 ease-out md:flex"
          : "w-72 max-w-[85vw] shadow-2xl",
        variant === "desktop" ? (collapsed ? "w-20" : "w-64") : ""
      ].join(" ")}
      aria-label="Primary"
    >
      <div className="flex h-16 items-center justify-between px-4">
        {!collapsed && (
          <div>
            <p className="text-sm font-semibold text-slate-950">Workbench</p>
            <p className="text-xs text-slate-500">Personal AI OS</p>
          </div>
        )}
        <button
          type="button"
          onClick={variant === "desktop" ? toggleSidebar : closeMobileSidebar}
          className="inline-flex size-10 items-center justify-center rounded-md text-slate-500 hover:bg-stone-100 hover:text-slate-950"
          aria-label={
            variant === "desktop"
              ? sidebarCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
              : "Close navigation menu"
          }
        >
          {variant === "desktop" ? (
            <ToggleIcon className="size-5" aria-hidden="true" />
          ) : (
            <X className="size-5" aria-hidden="true" />
          )}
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
                collapsed ? "justify-center" : ""
              ].join(" ")
            }
            onClick={variant === "mobile" ? closeMobileSidebar : undefined}
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {!collapsed && <span>{label}</span>}
            {collapsed && <span className="sr-only">{label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
