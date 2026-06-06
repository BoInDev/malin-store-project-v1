"use client";

import { Badge } from "@/components/ui/badge";
import type { PurchaseStatus, PaymentStatus } from "@/types/purchase";

const STATUS_CONFIG: Record<
  PurchaseStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline"; className: string }
> = {
  draft: {
    label: "ຮ່າງ",
    variant: "outline",
    className: "border-gray-400 text-gray-600 bg-gray-50",
  },
  pending: {
    label: "ລໍຖ້າອະນຸມັດ",
    variant: "outline",
    className: "border-yellow-400 text-yellow-700 bg-yellow-50",
  },
  approved: {
    label: "ອະນຸມັດແລ້ວ",
    variant: "outline",
    className: "border-blue-400 text-blue-700 bg-blue-50",
  },
  ordered: {
    label: "ສັ່ງຊື້ແລ້ວ",
    variant: "outline",
    className: "border-indigo-400 text-indigo-700 bg-indigo-50",
  },
  partial: {
    label: "ຮັບບາງສ່ວນ",
    variant: "outline",
    className: "border-orange-400 text-orange-700 bg-orange-50",
  },
  received: {
    label: "ຮັບຄົບແລ້ວ",
    variant: "outline",
    className: "border-green-400 text-green-700 bg-green-50",
  },
  closed: {
    label: "ປິດແລ້ວ",
    variant: "secondary",
    className: "border-gray-500 text-gray-700 bg-gray-100",
  },
  cancelled: {
    label: "ຍົກເລີກ",
    variant: "destructive",
    className: "border-red-400 text-red-700 bg-red-50",
  },
};

const PAYMENT_CONFIG: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  unpaid: { label: "ຍັງບໍ່ຈ່າຍ", className: "border-red-400 text-red-700 bg-red-50" },
  partial: { label: "ຈ່າຍບາງສ່ວນ", className: "border-orange-400 text-orange-700 bg-orange-50" },
  paid: { label: "ຈ່າຍຄົບ", className: "border-green-400 text-green-700 bg-green-50" },
};

interface PurchaseStatusBadgeProps {
  status: PurchaseStatus;
  className?: string;
}

export function PurchaseStatusBadge({ status, className }: PurchaseStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? {
    label: status,
    variant: "outline" as const,
    className: "",
  };
  return (
    <Badge variant={config.variant} className={`${config.className} ${className ?? ""}`}>
      {config.label}
    </Badge>
  );
}

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
  className?: string;
}

export function PaymentStatusBadge({ status, className }: PaymentStatusBadgeProps) {
  const config = PAYMENT_CONFIG[status] ?? { label: status, className: "" };
  return (
    <Badge variant="outline" className={`${config.className} ${className ?? ""}`}>
      {config.label}
    </Badge>
  );
}

export function getPurchaseStatusLabel(status: PurchaseStatus): string {
  return STATUS_CONFIG[status]?.label ?? status;
}
