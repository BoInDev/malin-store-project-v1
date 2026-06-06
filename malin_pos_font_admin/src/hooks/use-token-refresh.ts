"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import { authApi } from "@/api/auth.api";

export function useTokenRefresh() {
  const router = useRouter();
  const { accessToken, setAuth, clearAuth, user } = useAuthStore();

  useEffect(() => {
    // Only run in browser
    if (typeof window === "undefined") return;

    const storedToken = localStorage.getItem("accessToken");

    // If no token in store but exists in localStorage, verify it's valid
    if (!accessToken && storedToken) {
      authApi
        .getMe()
        .then((res) => {
          // Token is valid, update store
          setAuth(res.data.data, storedToken);
        })
        .catch(() => {
          // Token is invalid, clear everything
          clearAuth();
          router.replace("/login");
        });
    }

    // If no token at all, redirect to login
    if (!accessToken && !storedToken) {
      router.replace("/login");
    }

    // Set up token refresh interval (every 30 minutes)
    const interval = setInterval(async () => {
      if (storedToken) {
        try {
          const res = await authApi.refreshToken();
          const newToken = res.data?.data?.accessToken;
          if (newToken && user) {
            setAuth(user, newToken);
          }
        } catch (error) {
          // Refresh failed, redirect to login
          clearAuth();
          router.replace("/login");
        }
      }
    }, 30 * 60 * 1000); // 30 minutes

    return () => clearInterval(interval);
  }, [accessToken, setAuth, clearAuth, router, user]);
}