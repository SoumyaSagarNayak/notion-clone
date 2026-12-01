import { create } from "zustand";

export const useCoverImage = create((set) => ({
  url: undefined,
  documentId: undefined,
  isOpen: false,
  onOpen: (documentId) => set({ isOpen: true, url: undefined, documentId }),
  onClose: () => set({ isOpen: false, url: undefined, documentId: undefined }),
  onReplace: (url, documentId) => set({ isOpen: true, url, documentId }),
}));
export default useCoverImage;
