import { create } from "zustand";

export const useWordCount = create((set) => ({
  wordCount: 0,
  setWordCount: (count) => set({ wordCount: count }),
}));
export default useWordCount;
