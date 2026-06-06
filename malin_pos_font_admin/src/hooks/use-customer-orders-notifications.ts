"use client";

import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminOrderApi } from "@/api";
import { useNotifications } from "./use-notifications";

// ============================================
// Play a soft beep using Web Audio API
// (ບໍ່ຈຳເປັນຕ້ອງມີໄຟລ໌ MP3)
// ============================================
export function playNotificationSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(660, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    // ignore — AudioContext ບໍ່ຮອງຮັບ
  }
}

// ============================================
// Desktop Notification API
// ============================================
function showDesktopNotification(count: number) {
  if (typeof window === "undefined") return;
  if (Notification.permission !== "granted") return;
  try {
    new Notification("ຄຳສັ່ງຊື້ໃໝ່ — Malin POS", {
      body: `ມີຄຳສັ່ງຊື້ໃໝ່ ${count} ລາຍການ ລໍຖ້າຢືນຢັນ`,
      icon: "/favicon.ico",
      tag: "new-customer-order",
    });
  } catch {
    // ignore
  }
}

// ============================================
// ຂໍ Desktop Notification permission
// ============================================
export function requestNotificationPermission() {
  if (typeof window === "undefined") return;
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }
}

// ============================================
// Main Hook
// ============================================
export function useCustomerOrdersNotifications() {
  const previousPending = useRef<number | null>(null);
  const initialNotified = useRef(false);
  const addNotification = useNotifications((s) => s.addNotification);

  const { data } = useQuery({
    queryKey: ["customer-orders-stats-poll"],
    queryFn: () => adminOrderApi.getStats().then((r) => r.data?.data),
    refetchInterval: 20_000,
    refetchIntervalInBackground: false,
  });

  useEffect(() => {
    if (!data) return;

    const pending: number = data.pending_count ?? 0;
    const confirmed: number = data.confirmed_count ?? 0;
    const shipping: number = data.shipping_count ?? 0;

    // ---- Initial load: ສະແດງ notification ສຳລັບທຸກສະຖານະທີ່ຕ້ອງດູແລ ----
    if (!initialNotified.current) {
      initialNotified.current = true;

      if (pending > 0) {
        addNotification({
          title: "ຄຳສັ່ງຊື້ລໍຖ້າຢືນຢັນ",
          message: `ມີ ${pending} ຄຳສັ່ງຊື້ ລໍຖ້າຢືນຢັນ`,
          type: "warning",
          link: "/customer-orders?status=1",
        });
      }

      if (confirmed > 0) {
        addNotification({
          title: "ຄຳສັ່ງຊື້ຢືນຢັນແລ້ວ",
          message: `ມີ ${confirmed} ຄຳສັ່ງຊື້ ລໍຖ້າຈັດສົ່ງ`,
          type: "info",
          link: "/customer-orders?status=2",
        });
      }

      if (shipping > 0) {
        addNotification({
          title: "ກຳລັງສົ່ງ",
          message: `ມີ ${shipping} ຄຳສັ່ງຊື້ ກຳລັງຈັດສົ່ງ`,
          type: "info",
          link: "/customer-orders?status=3",
        });
      }
    }

    // ---- Pending count ເພີ່ມຂຶ້ນ: ມີ order ໃໝ່ ----
    if (previousPending.current !== null && pending > previousPending.current) {
      const diff = pending - previousPending.current;

      toast.info(`ມີຄຳສັ່ງຊື້ໃໝ່ ${diff} ລາຍການ!`, {
        description: "ຄລິກເພື່ອໄປຫາໜ້າຄຳສັ່ງຊື້",
        action: {
          label: "ເບິ່ງ",
          onClick: () => { window.location.href = "/customer-orders?status=1"; },
        },
        duration: 6000,
      });

      addNotification({
        title: "ຄຳສັ່ງຊື້ໃໝ່",
        message: `ມີຄຳສັ່ງຊື້ໃໝ່ ${diff} ລາຍການ ລໍຖ້າຢືນຢັນ`,
        type: "info",
        link: "/customer-orders?status=1",
      });

      playNotificationSound();
      showDesktopNotification(diff);
    }

    previousPending.current = pending;
  }, [data, addNotification]);

  return {
    pendingCount: (data?.pending_count ?? 0) as number,
    stats: data ?? null,
  };
}
