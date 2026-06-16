import { create } from "zustand";

type CurrentContext = {
  id: string;
  label: string;
};

type WorkbenchState = {
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  commandOpen: boolean;
  currentContext?: CurrentContext;
  toggleSidebar: () => void;
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;
  openCommand: () => void;
  closeCommand: () => void;
  setCurrentContext: (currentContext?: CurrentContext) => void;
};

export const useWorkbenchStore = create<WorkbenchState>((set) => ({
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  commandOpen: false,
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  openMobileSidebar: () => set({ mobileSidebarOpen: true }),
  closeMobileSidebar: () => set({ mobileSidebarOpen: false }),
  openCommand: () => set({ commandOpen: true }),
  closeCommand: () => set({ commandOpen: false }),
  setCurrentContext: (currentContext) => set({ currentContext })
}));
