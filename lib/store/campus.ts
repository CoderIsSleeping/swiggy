import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type CampusState = {
  isCampusMode: boolean;
  toggleCampusMode: () => void;
};

export const useCampus = create<CampusState>()(
  persist(
    (set) => ({
      isCampusMode: true,
      toggleCampusMode: () => set(({ isCampusMode }) => ({ isCampusMode: !isCampusMode })),
    }),
    {
      name: "swiggy-campus-mode",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
