"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { usePathname } from "next/navigation";

export function NavigationProgress() {
  const pathname = usePathname();
  const [width, setWidth]     = useState(0);
  const [opacity, setOpacity] = useState(0);
  const prevPath  = useRef(pathname);
  const interval  = useRef<ReturnType<typeof setInterval>>();
  const completing = useRef(false);

  const start = useCallback(() => {
    if (completing.current) return;
    clearInterval(interval.current);
    setOpacity(1);
    setWidth(8);
    interval.current = setInterval(() => {
      setWidth((w) => {
        if (w >= 75) { clearInterval(interval.current); return 75; }
        // Slow down as it approaches 75
        const step = Math.max(1, (75 - w) * 0.12);
        return w + step;
      });
    }, 180);
  }, []);

  const complete = useCallback(() => {
    completing.current = true;
    clearInterval(interval.current);
    setWidth(100);
    setTimeout(() => {
      setOpacity(0);
      setTimeout(() => {
        setWidth(0);
        completing.current = false;
      }, 250);
    }, 250);
  }, []);

  // Detect clicks on internal links → start bar
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      // Skip external, hash-only, blank target
      if (!href || href.startsWith("http") || href.startsWith("#") || a.target === "_blank") return;
      // Skip same page
      if (href === pathname) return;
      start();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [pathname, start]);

  // Detect route change completed → finish bar
  useEffect(() => {
    if (pathname !== prevPath.current) {
      prevPath.current = pathname;
      complete();
    }
  }, [pathname, complete]);

  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 99999,
        width: `${width}%`,
        height: "3px",
        opacity,
        background: "linear-gradient(90deg, #3b82f6, #60a5fa)",
        boxShadow: "0 0 8px rgba(59,130,246,0.7)",
        transition: width === 100
          ? "width 0.2s ease-out, opacity 0.25s ease"
          : "width 0.18s ease-out, opacity 0.15s ease",
        borderRadius: "0 2px 2px 0",
        pointerEvents: "none",
      }}
    />
  );
}
