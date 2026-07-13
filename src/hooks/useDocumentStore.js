import { create } from "zustand";

export const useDocumentStore = create((set) => ({
  refreshSidebarCounter: 0,
  refreshTrashCounter: 0,
  refreshFavoritesCounter: 0,

  triggerSidebarRefresh: () =>
    set((state) => ({ refreshSidebarCounter: state.refreshSidebarCounter + 1 })),
  triggerTrashRefresh: () =>
    set((state) => ({ refreshTrashCounter: state.refreshTrashCounter + 1 })),
  triggerFavoritesRefresh: () =>
    set((state) => ({ refreshFavoritesCounter: state.refreshFavoritesCounter + 1 })),
}));
