// ============================================
// Enums / Literals
// ============================================
export type PurchaseStatus =
  | "draft"
  | "pending"
  | "approved"
  | "ordered"
  | "partial"
  | "received"
  | "closed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "partial" | "paid";

// ============================================
// Nested / Shared types
// ============================================
export interface EmployeeRef {
  employee_id: number;
  first_name: string;
  last_name: string;
}

export interface SupplierRef {
  supplier_id: number;
  supplier_name: string;
  phone?: string;
  email?: string;
}

export interface WarehouseRef {
  warehouse_id: number;
  warehouse_name: string;
}

export interface BranchRef {
  branch_id: number;
  branch_name: string;
}

export interface PackTypeRef {
  pack_type_id: number;
  pack_type_name: string;
}

export interface ProductRef {
  item_product_id: number;
  item_product_name: string;
  item_product_code?: string;
  packType?: PackTypeRef;
  category?: { category_id: number; category_name: string };
}

// ============================================
// Purchase Detail
// ============================================
export interface PurchaseDetail {
  purchase_detail_id: number;
  purchase_id: number;
  item_product_id: number;
  item_pack_type_id: number;
  quantity_ordered: number;
  quantity_received: number;
  unit_cost: number;
  discount_amount: number;
  total_price: number;
  expiry_date?: string | null;
  production_date?: string | null;
  batch_number?: string | null;
  notes?: string | null;
  // Legacy fields
  purchase_values?: number;
  base_purchase_values?: number;
  price_purchase?: number;
  // Relations
  product?: ProductRef;
  packType?: PackTypeRef;
}

// ============================================
// Purchase Receipt (GRN)
// ============================================
export interface PurchaseReceiptDetail {
  receipt_detail_id: number;
  receipt_id: number;
  po_detail_id: number;
  item_product_id: number;
  quantity_received: number;
  unit_cost: number;
  expiry_date?: string | null;
  production_date?: string | null;
  batch_number?: string | null;
  notes?: string | null;
  product?: ProductRef;
}

export interface PurchaseReceipt {
  receipt_id: number;
  po_id: number;
  grn_number: string;
  received_date: string;
  received_by?: number | null;
  warehouse_id?: number | null;
  total_items?: number;
  notes?: string | null;
  is_partial: boolean;
  created_at: string;
  receiver?: EmployeeRef;
  warehouse?: WarehouseRef;
  details?: PurchaseReceiptDetail[];
}

// ============================================
// Purchase Payment
// ============================================
export interface PurchasePayment {
  payment_id: number;
  po_id: number;
  amount: number;
  payment_date: string;
  payment_method?: string | null;
  reference_no?: string | null;
  notes?: string | null;
  paid_by?: number | null;
  created_at: string;
  payer?: EmployeeRef;
}

// ============================================
// Purchase Status Log
// ============================================
export interface PurchaseStatusLog {
  log_id: number;
  po_id: number;
  old_status?: string | null;
  new_status: string;
  changed_by?: number | null;
  reason?: string | null;
  created_at: string;
  changer?: EmployeeRef;
}

// ============================================
// Purchase (main)
// ============================================
export interface Purchase {
  purchase_id: number;
  po_number: string;
  purchase_bill: string;
  status: PurchaseStatus;
  bill_status_id?: number;
  supplier_id?: number | null;
  warehouse_id?: number | null;
  branch_id?: number | null;
  order_date?: string | null;
  expected_date?: string | null;
  purchase_date?: string;
  sub_total: number;
  discount_amount: number;
  discount_percent: number;
  vat_percent: number;
  vat_amount: number;
  grand_total: number;
  paid_amount: number;
  balance: number;
  payment_status: PaymentStatus;
  payment_method?: string | null;
  currency_code: string;
  exchange_rate: number;
  notes?: string | null;
  terms?: string | null;
  reference_no?: string | null;
  approved_by?: number | null;
  approved_at?: string | null;
  cancelled_by?: number | null;
  cancelled_at?: string | null;
  cancelled_reason?: string | null;
  closed_by?: number | null;
  closed_at?: string | null;
  created_by?: number | null;
  created_at: string;
  updated_at: string;
  // Relations
  supplier?: SupplierRef;
  warehouse?: WarehouseRef;
  branch?: BranchRef;
  creator?: EmployeeRef;
  approver?: EmployeeRef;
  details?: PurchaseDetail[];
  receipts?: PurchaseReceipt[];
  payments?: PurchasePayment[];
  statusLogs?: PurchaseStatusLog[];
}

// ============================================
// Stats
// ============================================
export interface PurchaseStats {
  total: number;
  draft: number;
  pending: number;
  approved: number;
  ordered: number;
  partial: number;
  received: number;
  closed: number;
  cancelled: number;
  total_grand: number;
  total_paid: number;
  total_balance: number;
}

// ============================================
// Low stock suggestion
// ============================================
export interface LowStockItem {
  item_product_id: number;
  item_product_name: string;
  item_product_code?: string;
  total_quantity: number;
  warehouse_id: number;
  warehouse_name?: string;
  last_unit_cost?: number;
  supplier_id?: number;
  supplier_name?: string;
}

// ============================================
// API request bodies
// ============================================
export interface PurchaseDetailInput {
  item_product_id: number;
  item_pack_type_id: number;
  quantity_ordered: number;
  unit_cost: number;
  discount_amount?: number;
  discount_percent?: number;
  expiry_date?: string | null;
  production_date?: string | null;
  batch_number?: string | null;
  notes?: string | null;
}

export interface CreatePurchaseData {
  supplier_id?: number | null;
  warehouse_id?: number | null;
  branch_id?: number | null;
  order_date?: string | null;
  expected_date?: string | null;
  discount_amount?: number;
  discount_percent?: number;
  vat_percent?: number;
  currency_code?: string;
  exchange_rate?: number;
  notes?: string | null;
  terms?: string | null;
  items: PurchaseDetailInput[];
}

export type UpdatePurchaseData = Partial<CreatePurchaseData>;

export interface ReceiveItemInput {
  po_detail_id: number;
  item_product_id: number;
  quantity_received: number;
  unit_cost?: number | null;
  expiry_date?: string | null;
  production_date?: string | null;
  batch_number?: string | null;
  notes?: string | null;
}

export interface ReceivePurchaseData {
  warehouse_id: number;
  received_date?: string | null;
  notes?: string | null;
  items: ReceiveItemInput[];
}

export interface AddPaymentData {
  amount: number;
  payment_date: string;
  payment_method?: string | null;
  reference_no?: string | null;
  notes?: string | null;
}

export interface CancelPurchaseData {
  reason: string;
}

// ============================================
// List query params
// ============================================
export interface PurchaseListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: PurchaseStatus | "";
  supplier_id?: number | "";
  date_from?: string;
  date_to?: string;
}
