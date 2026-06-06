"use client";

import { usePermissions } from "@/hooks/usePermissions";
import { ShieldOff } from "lucide-react";

interface PageGuardProps {
  page: string;
  action?: string;
  children: React.ReactNode;
}

export function PageGuard({ page, action = "view", children }: PageGuardProps) {
  const { can, loaded } = usePermissions();

  if (!loaded) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!can(page, action)) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3 text-muted-foreground">
        <ShieldOff className="h-12 w-12" />
        <p className="text-lg font-medium">ທ່ານບໍ່ມີສິດເຂົ້າເບິ່ງໜ້ານີ້</p>
      </div>
    );
  }

  return <>{children}</>;
}
