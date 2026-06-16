import { create } from "zustand";

type CurrentContext = {
  id: string;
  label: string;
};

type WorkbenchState = {
  sidebarCollapsed: boolean;
  commandOpen: boolean;
  currentContext?: CurrentContext;
  toggleSidebar: () => void;
  openCommand: () => void;
  closeCommand: () => void;
  setCurrentContext: (currentContext?: CurrentContext) => void;
};

export const useWorkbenchStore = create<WorkbenchState>((set) => ({
  sidebarCollapsed: false,
  commandOpen: false,
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  openCommand: () => set({ commandOpen: true }),
  closeCommand: () => set({ commandOpen: false }),
  setCurrentContext: (currentContext) => set({ currentContext })
}));
