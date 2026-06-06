"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";
import { getSocket, disconnectSocket } from "@/lib/socket";

const EVENTS = {
  ORDER_CONFIRMED: "order:confirmed",
  ORDER_SHIPPING: "order:shipping",
  ORDER_DELIVERED: "order:delivered",
  ORDER_CANCELLED: "order:cancelled",
};

export function useSocketNotifications() {
  const { isAuthenticated, user } = useAuthStore();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated || !user?.customer_id) return;

    const socket = getSocket();

    const invalidateOrders = () => {
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      queryClient.invalidateQueries({ queryKey: ["order-detail"] });
    };

    socket.on(EVENTS.ORDER_CONFIRMED, (data) => {
      toast.success("ຄຳສັ່ງຊື້ຖືກຢືນຢັນແລ້ວ!", {
        description: `ໃບບິນ ${data.bill_number} ຖືກຢືນຢັນ ແລະ ກຳລັງດຳເນີນການ`,
        duration: 6000,
      });
      invalidateOrders();
    });

    socket.on(EVENTS.ORDER_SHIPPING, (data) => {
      toast.info("ສິນຄ້າກຳລັງຖືກສົ່ງ!", {
        description: `ໃບບິນ ${data.bill_number} ກຳລັງສົ່ງໃຫ້ທ່ານ`,
        duration: 6000,
      });
      invalidateOrders();
    });

    socket.on(EVENTS.ORDER_DELIVERED, (data) => {
      toast.success("ສົ່ງສຳເລັດ! 🎉", {
        description: `ໃບບິນ ${data.bill_number} ສົ່ງສຳເລັດ. ຂອບໃຈທີ່ຊື້ສິນຄ້າ`,
        duration: 8000,
      });
      invalidateOrders();
    });

    socket.on(EVENTS.ORDER_CANCELLED, (data) => {
      toast.error("ຄຳສັ່ງຊື້ຖືກຍົກເລີກ", {
        description: `ໃບບິນ ${data.bill_number} ຖືກຍົກເລີກ`,
        duration: 6000,
      });
      invalidateOrders();
    });

    return () => {
      socket.off(EVENTS.ORDER_CONFIRMED);
      socket.off(EVENTS.ORDER_SHIPPING);
      socket.off(EVENTS.ORDER_DELIVERED);
      socket.off(EVENTS.ORDER_CANCELLED);
    };
  }, [isAuthenticated, user?.customer_id, queryClient]);

  // Disconnect when user logs out
  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
    }
  }, [isAuthenticated]);
}
