"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";
import { getAdminSocket, disconnectAdminSocket } from "@/lib/socket";
import { useNotifications } from "./use-notifications";
import { playNotificationSound } from "./use-customer-orders-notifications";

const EVENTS = {
  ORDER_NEW: "order:new",
  ORDER_CONFIRMED: "order:confirmed",
  ORDER_SHIPPING: "order:shipping",
  ORDER_DELIVERED: "order:delivered",
  ORDER_CANCELLED: "order:cancelled",
  STOCK_LOW: "stock:low",
  SALE_NEW: "sale:new",
  REQUEST_NEW: "request:new",
  REQUEST_APPROVED: "request:approved",
  REQUEST_REJECTED: "request:rejected",
  REQUEST_PICKING: "request:picking",
  REQUEST_READY: "request:ready",
  REQUEST_COMPLETED: "request:completed",
  REQUEST_CANCELLED: "request:cancelled",
};

export function useAdminSocketNotifications() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();
  const addNotification = useNotifications((s) => s.addNotification);

  useEffect(() => {
    if (!user || !accessToken) return;

    // Disconnect any stale socket first (e.g. after token refresh)
    disconnectAdminSocket();
    const socket = getAdminSocket();

    const invalidateOrders = () => {
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats-poll"] });
    };

    socket.on("connect_error", (err) => {
      console.warn("[Socket] ເຊື່ອມຕໍ່ບໍ່ໄດ້:", err.message);
    });

    socket.on(EVENTS.ORDER_NEW, (data) => {
      playNotificationSound();

      toast.info(`ຄຳສັ່ງຊື້ໃໝ່ — ${data.bill_number}`, {
        description: "ກຳລັງລໍຖ້າຢືນຢັນ",
        action: {
          label: "ເບິ່ງ",
          onClick: () => { window.location.href = "/customer-orders?status=1"; },
        },
        duration: 7000,
      });

      addNotification({
        title: "ຄຳສັ່ງຊື້ໃໝ່",
        message: `ໃບບິນ ${data.bill_number} ລໍຖ້າຢືນຢັນ`,
        type: "info",
        link: "/customer-orders?status=1",
      });

      invalidateOrders();
    });

    socket.on(EVENTS.ORDER_CONFIRMED, (data) => {
      playNotificationSound();
      toast.success(`ຢືນຢັນແລ້ວ — ${data.bill_number}`, {
        description: "ຄຳສັ່ງຊື້ຖືກຢືນຢັນ, ກຽມສົ່ງສິນຄ້າ",
        action: {
          label: "ເບິ່ງ",
          onClick: () => { window.location.href = "/customer-orders?status=2"; },
        },
        duration: 5000,
      });
      addNotification({
        title: "ຢືນຢັນຄຳສັ່ງຊື້",
        message: `ໃບບິນ ${data.bill_number} ຖືກຢືນຢັນແລ້ວ`,
        type: "success",
        link: "/customer-orders?status=2",
      });
      invalidateOrders();
    });

    socket.on(EVENTS.ORDER_SHIPPING, (data) => {
      playNotificationSound();
      toast.info(`ກຳລັງສົ່ງ — ${data.bill_number}`, {
        description: "ສິນຄ້າອອກຈາກຄັງແລ້ວ",
        action: {
          label: "ເບິ່ງ",
          onClick: () => { window.location.href = "/customer-orders?status=3"; },
        },
        duration: 5000,
      });
      addNotification({
        title: "ກຳລັງສົ່ງສິນຄ້າ",
        message: `ໃບບິນ ${data.bill_number} ກຳລັງສົ່ງ`,
        type: "info",
        link: "/customer-orders?status=3",
      });
      invalidateOrders();
    });

    socket.on(EVENTS.ORDER_DELIVERED, (data) => {
      playNotificationSound();
      toast.success(`ສົ່ງສຳເລັດ — ${data.bill_number}`, {
        description: "ລູກຄ້າໄດ້ຮັບສິນຄ້າແລ້ວ",
        action: {
          label: "ເບິ່ງ",
          onClick: () => { window.location.href = "/customer-orders?status=4"; },
        },
        duration: 5000,
      });
      addNotification({
        title: "ສົ່ງສຳເລັດ",
        message: `ໃບບິນ ${data.bill_number} ສົ່ງສຳເລັດ`,
        type: "success",
        link: "/customer-orders?status=4",
      });
      invalidateOrders();
    });

    socket.on(EVENTS.ORDER_CANCELLED, (data) => {
      playNotificationSound();
      toast.warning(`ຍົກເລີກ — ${data.bill_number}`, {
        description: "ຄຳສັ່ງຊື້ຖືກຍົກເລີກ",
        action: {
          label: "ເບິ່ງ",
          onClick: () => { window.location.href = "/customer-orders?status=0"; },
        },
        duration: 6000,
      });
      addNotification({
        title: "ຍົກເລີກຄຳສັ່ງຊື້",
        message: `ໃບບິນ ${data.bill_number} ຖືກຍົກເລີກ`,
        type: "warning",
        link: "/customer-orders?status=0",
      });
      invalidateOrders();
    });

    socket.on(EVENTS.STOCK_LOW, (data) => {
      toast.warning(`ສະຕັອກໃກ້ໝົດ: ${data.product_name}`, {
        description: `ເຫຼືອ ${data.quantity} ໜ່ວຍ`,
        duration: 8000,
      });
      addNotification({
        title: "ສະຕັອກໃກ້ໝົດ",
        message: `${data.product_name} ເຫຼືອ ${data.quantity} ໜ່ວຍ`,
        type: "warning",
        link: "/inventory",
      });
    });

    socket.on(EVENTS.SALE_NEW, (data) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      addNotification({
        title: "ການຂາຍໃໝ່",
        message: `ໃບບິນ ${data.bill_number}`,
        type: "success",
        link: "/sales",
      });
    });

    // ============================================
    // ໃບເບີກສິນຄ້າ (Stock Requests)
    // ============================================
    socket.on(EVENTS.REQUEST_NEW, (data) => {
      playNotificationSound();
      toast.info(`ໃບເບີກໃໝ່ — ${data.request_bill}`, {
        description: `ປະເພດ: ${data.request_type || "ເບີກສິນຄ້າ"} • ລໍຖ້າອະນຸມັດ`,
        action: {
          label: "ເບິ່ງ",
          onClick: () => { window.location.href = "/requests"; },
        },
        duration: 7000,
      });
      addNotification({
        title: "ໃບເບີກໃໝ່",
        message: `${data.request_bill} ລໍຖ້າອະນຸມັດ`,
        type: "info",
        link: "/requests",
      });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    });

    socket.on(EVENTS.REQUEST_APPROVED, (data) => {
      playNotificationSound();
      toast.success(`ອະນຸມັດໃບເບີກ — ${data.request_bill}`, {
        description: "ໃບເບີກໄດ້ຮັບການອະນຸມັດແລ້ວ",
        action: {
          label: "ເບິ່ງ",
          onClick: () => { window.location.href = "/requests"; },
        },
        duration: 5000,
      });
      addNotification({
        title: "ອະນຸມັດໃບເບີກ",
        message: `${data.request_bill} ໄດ້ຮັບການອະນຸມັດ`,
        type: "success",
        link: "/requests",
      });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    });

    socket.on(EVENTS.REQUEST_REJECTED, (data) => {
      playNotificationSound();
      toast.warning(`ປະຕິເສດໃບເບີກ — ${data.request_bill}`, {
        description: "ໃບເບີກຖືກປະຕິເສດ",
        action: {
          label: "ເບິ່ງ",
          onClick: () => { window.location.href = "/requests"; },
        },
        duration: 6000,
      });
      addNotification({
        title: "ປະຕິເສດໃບເບີກ",
        message: `${data.request_bill} ຖືກປະຕິເສດ`,
        type: "warning",
        link: "/requests",
      });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    });

    socket.on(EVENTS.REQUEST_PICKING, (data) => {
      toast.info(`ກຳລັງຈັດ — ${data.request_bill}`, {
        description: "ໃບເບີກຢູ່ລະຫວ່າງການຈັດສິນຄ້າ",
        action: { label: "ເບິ່ງ", onClick: () => { window.location.href = "/requests"; } },
        duration: 4000,
      });
      addNotification({ title: "ກຳລັງຈັດ", message: `${data.request_bill} ຢູ່ລະຫວ່າງຈັດສິນຄ້າ`, type: "info", link: "/requests" });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    });

    socket.on(EVENTS.REQUEST_READY, (data) => {
      playNotificationSound();
      toast.success(`ກຽມສົ່ງ — ${data.request_bill}`, {
        description: "ສິນຄ້າຈັດຄົບ ລໍຖ້າຮັບ",
        action: { label: "ເບິ່ງ", onClick: () => { window.location.href = "/requests"; } },
        duration: 7000,
      });
      addNotification({ title: "ກຽມສົ່ງ", message: `${data.request_bill} ລໍຖ້າຮັບສິນຄ້າ`, type: "success", link: "/requests" });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    });

    socket.on(EVENTS.REQUEST_COMPLETED, (data) => {
      toast.success(`ສຳເລັດ — ${data.request_bill}`, {
        description: "ໃບເບີກສຳເລັດ ສິນຄ້າຖ່າຍແລ້ວ",
        duration: 4000,
      });
      addNotification({ title: "ໃບເບີກສຳເລັດ", message: `${data.request_bill} ສຳເລັດ`, type: "success", link: "/requests" });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    });

    socket.on(EVENTS.REQUEST_CANCELLED, (data) => {
      toast.warning(`ຍົກເລີກ — ${data.request_bill}`, {
        description: "ໃບເບີກຖືກຍົກເລີກ",
        duration: 5000,
      });
      addNotification({ title: "ຍົກເລີກໃບເບີກ", message: `${data.request_bill} ຖືກຍົກເລີກ`, type: "warning", link: "/requests" });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    });

    return () => {
      Object.values(EVENTS).forEach((ev) => socket.off(ev));
      socket.off("connect_error");
    };
  }, [user, accessToken, queryClient, addNotification]);

  // Disconnect on logout
  useEffect(() => {
    if (!user) disconnectAdminSocket();
  }, [user]);
}
