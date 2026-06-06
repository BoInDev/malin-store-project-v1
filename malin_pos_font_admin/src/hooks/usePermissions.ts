"use client";

import { useAuthStore } from "@/store/auth.store";
import { usePermissionStore } from "@/store/permission.store";

export const usePermissions = () => {
  const user = useAuthStore((s) => s.user);
  const { permissions, loaded } = usePermissionStore();

  const isAdmin = user?.role_id === 1;

  const can = (page: string, action: string): boolean => {
    if (isAdmin) return true;
    return permissions?.[page]?.[action] === true;
  };

  const canAny = (page: string, actions: string[]): boolean => {
    if (isAdmin) return true;
    return actions.some((a) => permissions?.[page]?.[a] === true);
  };

  const canPage = (page: string): boolean => {
    if (isAdmin) return true;
    const pagePerms = permissions?.[page];
    if (!pagePerms) return false;
    return Object.values(pagePerms).some(Boolean);
  };

  return { can, canAny, canPage, isAdmin, loaded };
};
