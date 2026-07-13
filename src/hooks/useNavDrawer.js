import { create } from "zustand";

export const useNavDrawer = create((set) => ({
  isInnerPopoverOpen: false,
  setInnerPopoverOpen: (open) => set({ isInnerPopoverOpen: open }),
}));
export default useNavDrawer;
