"use client";

import { usePermissions } from "@/hooks/usePermissions";

interface CanProps {
  page: string;
  action: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function Can({ page, action, children, fallback = null }: CanProps) {
  const { can } = usePermissions();
  return can(page, action) ? <>{children}</> : <>{fallback}</>;
}
