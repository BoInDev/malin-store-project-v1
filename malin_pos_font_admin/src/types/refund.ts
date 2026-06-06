export type RefundReason =
  | "defective"
  | "wrong_item"
  | "customer_request"
  | "other";

export type RefundMethod = "cash" | "transfer" | "store_credit";

export type RefundType = "full" | "partial";

export type RefundStatus = "pending" | "approved" | "completed" | "cancelled";

export interface RefundBillDetail {
  sale_item_detail_id: number;
  item_product_id: number;
  quantity: number;
  unit_price: number;
  discount_amount: number;
  total_price: number;
  quantity_refunded: number;
  quantity_remaining: number;
  can_refund: boolean;
  product?: {
    item_product_id: number;
    item_name: string;
    item_code: string;
    packType?: { item_pack_type_id: number; item_pack_type_name: string };
  };
}

export interface RefundBill {
  sale_item_id: number;
  sale_bill_number: string;
  customer_id: number | null;
  grand_total_price: number;
  total_refunded: number;
  refund_status: string | null;
  add_date: string;
  payment_status_id: number;
  can_refund: boolean;
  days_since: number;
  refund_window_days: number;
  details: RefundBillDetail[];
  customer?: {
    customer_id: number;
    first_name: string;
    last_name: string;
    phone_number?: string;
    points?: number;
  } | null;
  employee?: { employee_id: number; first_name: string; last_name: string } | null;
}

export interface RefundDetailRow {
  refund_detail_id: number;
  refund_id: number;
  sale_item_detail_id: number;
  item_product_id: number;
  quantity_original: number;
  quantity_refunded: number;
  unit_price: number;
  discount_amount: number;
  refund_amount: number;
  return_to_stock: number;
  warehouse_id: number | null;
  product?: { item_product_id: number; item_name: string; item_code: string };
  warehouse?: { warehouse_id: number; warehouse_name: string };
}

export interface Refund {
  refund_id: number;
  refund_number: string;
  sale_item_id: number;
  sale_bill_number: string;
  refund_type: RefundType;
  reason: RefundReason;
  reason_note: string | null;
  total_refund: number;
  refund_method: RefundMethod;
  refund_reference: string | null;
  return_to_stock: number;
  points_deducted: number;
  float_id: number | null;
  status: RefundStatus;
  created_by: number;
  created_at: string;
  details?: RefundDetailRow[];
  sale?: {
    sale_bill_number: string;
    grand_total_price: number;
    add_date?: string;
    customer?: { first_name: string; last_name: string } | null;
  };
  creator?: { first_name: string; last_name: string };
}

export interface RefundStats {
  total_refunds: number;
  total_amount: number;
  by_reason: { reason: RefundReason; count: number; amount: string }[];
}

export const REFUND_REASON_LABELS: Record<RefundReason, string> = {
  defective: "ສິນຄ້າເສຍຫາຍ",
  wrong_item: "ສິນຄ້າຜິດ",
  customer_request: "ລູກຄ້າຮ້ອງຂໍ",
  other: "ອື່ນໆ",
};

export const REFUND_METHOD_LABELS: Record<RefundMethod, string> = {
  cash: "ເງິນສົດ",
  transfer: "ໂອນ",
  store_credit: "ເຄຣດິດຮ້ານ",
};
