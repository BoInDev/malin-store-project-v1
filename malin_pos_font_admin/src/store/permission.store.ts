"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

// { "/products": { view: true, create: false, ... }, ... }
export type PermissionMap = Record<string, Record<string, boolean>>;

interface PermissionState {
  permissions: PermissionMap;
  loaded: boolean;
  setPermissions: (perms: PermissionMap) => void;
  clearPermissions: () => void;
}

export const usePermissionStore = create<PermissionState>()(
  persist(
    (set) => ({
      permissions: {},
      loaded: false,

      setPermissions: (perms) => set({ permissions: perms, loaded: true }),

      clearPermissions: () => set({ permissions: {}, loaded: false }),
    }),
    {
      name: "permission-storage",
      partialize: (state) => ({
        permissions: state.permissions,
        loaded: state.loaded,
      }),
    }
  )
);
