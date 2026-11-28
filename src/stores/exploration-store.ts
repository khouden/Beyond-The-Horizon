"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ExplorationState {
  exploredSlugs: string[];
  markExplored: (slug: string) => void;
  resetProgress: () => void;
}

export const useExplorationStore = create<ExplorationState>()(
  persist(
    (set) => ({
      exploredSlugs: [],
      markExplored: (slug) =>
        set((state) =>
          state.exploredSlugs.includes(slug)
            ? state
            : { exploredSlugs: [...state.exploredSlugs, slug] }
        ),
      resetProgress: () => set({ exploredSlugs: [] }),
    }),
    {
      name: "bth-explored-experiments-v1",
    }
  )
);
