"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    // Hydrate check
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!isAuthenticated && !token) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated && typeof window !== "undefined") {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      return (
        <div className="flex h-screen items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      );
    }
  }

  return <>{children}</>;
}
