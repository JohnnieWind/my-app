import { Menu, Search } from "lucide-react";
import { useWorkbenchStore } from "../stores/workbench-store";

export function Topbar() {
  const openCommand = useWorkbenchStore((state) => state.openCommand);
  const openMobileSidebar = useWorkbenchStore(
    (state) => state.openMobileSidebar
  );

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-stone-200 bg-white px-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={openMobileSidebar}
          className="inline-flex size-10 items-center justify-center rounded-md text-slate-500 hover:bg-stone-100 hover:text-slate-950 md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
        <div>
          <p className="text-sm font-semibold text-slate-950">Workbench</p>
          <p className="text-xs text-slate-500">Focus, search, and compose</p>
        </div>
      </div>

      <button
        type="button"
        onClick={openCommand}
        className="inline-flex h-10 min-w-0 items-center gap-2 rounded-md border border-stone-200 bg-stone-50 px-3 text-sm text-slate-600 hover:border-stone-300 hover:bg-white hover:text-slate-950"
        aria-label="Open command palette"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Command</span>
        <kbd className="rounded border border-stone-200 bg-white px-2 py-0.5 text-xs text-slate-500">
          Cmd/Ctrl + K
        </kbd>
      </button>
    </header>
  );
}
