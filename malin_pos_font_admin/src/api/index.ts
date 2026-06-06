import axios from "./axios";

// ============================================
// Master Data
// ============================================
export const roleApi = {
  getAll: (params?: any) => axios.get("/roles", { params }),
  getById: (id: number) => axios.get(`/roles/${id}`),
  create: (data: any) => axios.post("/roles", data),
  update: (id: number, data: any) => axios.put(`/roles/${id}`, data),
  remove: (id: number) => axios.delete(`/roles/${id}`),
};

export const positionApi = {
  getAll: (params?: any) => axios.get("/positions", { params }),
  getById: (id: number) => axios.get(`/positions/${id}`),
  create: (data: any) => axios.post("/positions", data),
  update: (id: number, data: any) => axios.put(`/positions/${id}`, data),
  remove: (id: number) => axios.delete(`/positions/${id}`),
};

export const departApi = {
  getAll: (params?: any) => axios.get("/departs", { params }),
  getById: (id: number) => axios.get(`/departs/${id}`),
  create: (data: any) => axios.post("/departs", data),
  update: (id: number, data: any) => axios.put(`/departs/${id}`, data),
  remove: (id: number) => axios.delete(`/departs/${id}`),
};

// ============================================
// Location
// ============================================
export const provinceApi = {
  getAll: (params?: any) => axios.get("/provinces", { params }),
  getById: (id: number) => axios.get(`/provinces/${id}`),
  create: (data: any) => axios.post("/provinces", data),
  update: (id: number, data: any) => axios.put(`/provinces/${id}`, data),
  remove: (id: number) => axios.delete(`/provinces/${id}`),
};

export const districtApi = {
  getAll: (params?: any) => axios.get("/districts", { params }),
  getById: (id: number) => axios.get(`/districts/${id}`),
  create: (data: any) => axios.post("/districts", data),
  update: (id: number, data: any) => axios.put(`/districts/${id}`, data),
  remove: (id: number) => axios.delete(`/districts/${id}`),
};

export const villageApi = {
  getAll: (params?: any) => axios.get("/villages", { params }),
  getById: (id: number) => axios.get(`/villages/${id}`),
  create: (data: any) => axios.post("/villages", data),
  update: (id: number, data: any) => axios.put(`/villages/${id}`, data),
  remove: (id: number) => axios.delete(`/villages/${id}`),
};

export const branchApi = {
  getAll: (params?: any) => axios.get("/branches", { params }),
  getById: (id: number) => axios.get(`/branches/${id}`),
  create: (data: any) => axios.post("/branches", data),
  update: (id: number, data: any) => axios.put(`/branches/${id}`, data),
  remove: (id: number) => axios.delete(`/branches/${id}`),
};

// ============================================
// Users
// ============================================
export const employeeApi = {
  getAll: (params?: any) => axios.get("/employees", { params }),
  getById: (id: number) => axios.get(`/employees/${id}`),
  create: (data: FormData) =>
    axios.post("/employees", data, {
      headers: { "Content-Type": undefined }, // ✅ ໃຫ້ axios set boundary ເອງ
    }),
  update: (id: number, data: FormData) =>
    axios.put(`/employees/${id}`, data, {
      headers: { "Content-Type": undefined }, // ✅
    }),
  resetPassword: (id: number, data: any) =>
    axios.put(`/employees/${id}/reset-password`, data),
  remove: (id: number) => axios.delete(`/employees/${id}`),
};

export const customerApi = {
  getAll: (params?: any) => axios.get("/customers", { params }),
  getById: (id: number) => axios.get(`/customers/${id}`),
  create: (data: FormData) =>
    axios.post("/customers", data, {
      headers: { "Content-Type": undefined }, // ✅
    }),
  update: (id: number, data: FormData) =>
    axios.put(`/customers/${id}`, data, {
      headers: { "Content-Type": undefined }, // ✅
    }),
  updatePoints: (id: number, data: any) =>
    axios.put(`/customers/${id}/points`, data),
  remove: (id: number) => axios.delete(`/customers/${id}`),
};

// ============================================
// Product
// ============================================
export const categoryApi = {
  getAll: (params?: any) => axios.get("/categories", { params }),
  getById: (id: number) => axios.get(`/categories/${id}`),
  create: (data: any) => axios.post("/categories", data),
  update: (id: number, data: any) => axios.put(`/categories/${id}`, data),
  remove: (id: number) => axios.delete(`/categories/${id}`),
};

export const packTypeApi = {
  getAll: () => axios.get("/pack-types"),
  getById: (id: number) => axios.get(`/pack-types/${id}`),
  create: (data: any) => axios.post("/pack-types", data),
  update: (id: number, data: any) => axios.put(`/pack-types/${id}`, data),
  remove: (id: number) => axios.delete(`/pack-types/${id}`),
};

export const saleTypeApi = {
  getAll: () => axios.get("/sale-types"),
  create: (data: any) => axios.post("/sale-types", data),
  update: (id: number, data: any) => axios.put(`/sale-types/${id}`, data),
  remove: (id: number) => axios.delete(`/sale-types/${id}`),
};

export const productApi = {
  getAll: (params?: any) => axios.get("/products", { params }),
  getById: (id: number) => axios.get(`/products/${id}`),
  getByBarcode: (barcode: string) => axios.get(`/products/barcode/${barcode}`),
  create: (data: FormData) =>
    axios.post("/products", data, {
      headers: { "Content-Type": undefined }, // ✅
    }),
  update: (id: number, data: FormData) =>
    axios.put(`/products/${id}`, data, {
      headers: { "Content-Type": undefined }, // ✅
    }),
  remove: (id: number) => axios.delete(`/products/${id}`),
  addSalePrice: (id: number, data: any) =>
    axios.post(`/products/${id}/sale-prices`, data),
};

// ============================================
// Warehouse / Stock
// ============================================
export const warehouseApi = {
  getAllTypes: () => axios.get("/warehouses/types"),
  createType: (data: any) => axios.post("/warehouses/types", data),
  updateType: (id: number, data: any) =>
    axios.put(`/warehouses/types/${id}`, data),
  deleteType: (id: number) => axios.delete(`/warehouses/types/${id}`),
  getAll: (params?: any) => axios.get("/warehouses", { params }),
  getById: (id: number) => axios.get(`/warehouses/${id}`),
  create: (data: any) => axios.post("/warehouses", data),
  update: (id: number, data: any) => axios.put(`/warehouses/${id}`, data),
  remove: (id: number) => axios.delete(`/warehouses/${id}`),
  getStocks: (id: number, params?: any) =>
    axios.get(`/warehouses/${id}/stocks`, { params }),
  // Hierarchy
  getTree: () => axios.get("/warehouses/tree"),
  getByLevel: (level: "main" | "branch" | "shop") =>
    axios.get(`/warehouses/by-level/${level}`),
  getAllowedSources: (id: number) =>
    axios.get(`/warehouses/${id}/allowed-sources`),
};

export const stockApi = {
  getAll: (params?: any) => axios.get("/stocks", { params }),
  getById: (id: number) => axios.get(`/stocks/${id}`),
  adjust: (data: any) => axios.post("/stocks/adjust", data),
};

export const movementApi = {
  getAll: (params?: any) => axios.get("/movements", { params }),
  getTypes: () => axios.get("/movements/types"),
};

// ============================================
// Supplier / Purchase / Request / Sale
// ============================================
export const supplierApi = {
  getAll: (params?: any) => axios.get("/suppliers", { params }),
  getById: (id: number) => axios.get(`/suppliers/${id}`),
  create: (data: any) => axios.post("/suppliers", data),
  update: (id: number, data: any) => axios.put(`/suppliers/${id}`, data),
  remove: (id: number) => axios.delete(`/suppliers/${id}`),
};

export const purchaseApi = {
  // List & detail
  getAll: (params?: any) => axios.get("/purchases", { params }),
  getById: (id: number) => axios.get(`/purchases/${id}`),
  getStats: (params?: any) => axios.get("/purchases/stats", { params }),
  getLowStock: (params?: any) => axios.get("/purchases/low-stock", { params }),
  getSupplierPrice: (supplierId: number, productId: number) =>
    axios.get(`/purchases/supplier-price/${supplierId}/${productId}`),
  getPriceComparison: (productId: number) =>
    axios.get(`/purchases/price-comparison/${productId}`),

  // CRUD
  create: (data: any) => axios.post("/purchases", data),
  update: (id: number, data: any) => axios.put(`/purchases/${id}`, data),
  remove: (id: number) => axios.delete(`/purchases/${id}`),

  // Workflow
  submit: (id: number) => axios.post(`/purchases/${id}/submit`),
  approve: (id: number) => axios.post(`/purchases/${id}/approve`),
  markOrdered: (id: number) => axios.post(`/purchases/${id}/order`),
  receive: (id: number, data: any) => axios.post(`/purchases/${id}/receive`, data),
  close: (id: number) => axios.post(`/purchases/${id}/close`),
  cancel: (id: number, data: { reason: string }) => axios.put(`/purchases/${id}/cancel`, data),

  // Payments
  getPayments: (id: number) => axios.get(`/purchases/${id}/payments`),
  addPayment: (id: number, data: any) => axios.post(`/purchases/${id}/payments`, data),

  // Legacy cart (used by old purchase flow)
  newCartUuid: () => axios.post("/purchases/cart"),
  getCart: (uuid: string) => axios.get(`/purchases/cart/${uuid}`),
  addToCart: (uuid: string, data: any) => axios.post(`/purchases/cart/${uuid}/items`, data),
  updateCartItem: (uuid: string, cartId: number, data: any) =>
    axios.put(`/purchases/cart/${uuid}/items/${cartId}`, data),
  removeCartItem: (uuid: string, cartId: number) =>
    axios.delete(`/purchases/cart/${uuid}/items/${cartId}`),
  clearCart: (uuid: string) => axios.delete(`/purchases/cart/${uuid}`),
  confirmFromCart: (data: any) => axios.post("/purchases/confirm-from-cart", data),

  // Legacy aliases
  confirm: (data: any) => axios.post("/purchases/confirm-from-cart", data),
  cancelPurchase: (id: number, data?: any) => axios.put(`/purchases/${id}/cancel`, data || {}),
  updateStatus: (id: number, data: any) => axios.put(`/purchases/${id}/status`, data),
};

export const requestApi = {
  getAll: (params?: any) => axios.get("/requests", { params }),
  getById: (id: number) => axios.get(`/requests/${id}`),
  getTypes: () => axios.get("/requests/types"),
  getStatuses: () => axios.get("/requests/statuses"),
  newCartUuid: () => axios.post("/requests/cart"),
  getCart: (uuid: string) => axios.get(`/requests/cart/${uuid}`),
  addToCart: (uuid: string, data: any) => axios.post(`/requests/cart/${uuid}/items`, data),
  removeCartItem: (uuid: string, cartId: number) => axios.delete(`/requests/cart/${uuid}/items/${cartId}`),
  clearCart: (uuid: string) => axios.delete(`/requests/cart/${uuid}`),
  confirm: (data: any) => axios.post("/requests", data),
  updateStatus: (id: number, data: any) =>
    axios.put(`/requests/${id}/status`, data),
};

export const adminOrderApi = {
  getAll: (params?: any) => axios.get("/admin/orders", { params }),
  getStats: () => axios.get("/admin/orders/stats"),
  getById: (id: number) => axios.get(`/admin/orders/${id}`),
  confirm: (id: number, data: { warehouse_id: number }) =>
    axios.put(`/admin/orders/${id}/confirm`, data),
  ship: (id: number) => axios.put(`/admin/orders/${id}/ship`),
  deliver: (id: number) => axios.put(`/admin/orders/${id}/deliver`),
  cancel: (id: number, data: { reason?: string }) =>
    axios.put(`/admin/orders/${id}/cancel`, data),
  approveCancel: (id: number) => axios.put(`/admin/orders/${id}/approve-cancel`),
  rejectCancel: (id: number) => axios.put(`/admin/orders/${id}/reject-cancel`),
  markRefunded: (id: number) => axios.put(`/admin/orders/${id}/mark-refunded`),
};

export const cashFloatApi = {
  // Level 1 — base shift
  getCurrent: () => axios.get("/cash-floats/current"),
  open: (data: { open_amount: number; note?: string }) => axios.post("/cash-floats/open", data),
  close: (id: number, data: { close_amount: number; note?: string }) =>
    axios.put(`/cash-floats/${id}/close`, data),
  getById: (id: number) => axios.get(`/cash-floats/${id}`),
  getSummary: (id: number) => axios.get(`/cash-floats/${id}/summary`),
  getAll: (params?: any) => axios.get("/cash-floats", { params }),

  // Level 3 — denominations
  getDenominations: () => axios.get("/cash-floats/denominations"),
  saveCounts: (id: number, data: { count_type: "open" | "close"; counts: { denomination_id: number; quantity: number }[] }) =>
    axios.post(`/cash-floats/${id}/counts`, data),
  getCounts: (id: number, count_type?: string) =>
    axios.get(`/cash-floats/${id}/counts`, { params: count_type ? { count_type } : {} }),

  // Level 3 — balance
  getBalance: (id: number) => axios.get(`/cash-floats/${id}/balance`),

  // Level 3 — transactions
  addTransaction: (id: number, data: { txn_type: "in" | "out"; amount: number; reason?: string }) =>
    axios.post(`/cash-floats/${id}/transactions`, data),
  getTransactions: (id: number) => axios.get(`/cash-floats/${id}/transactions`),

  // Level 3 — top-up requests
  requestTopup: (id: number, data: { requested_amount: number; reason?: string }) =>
    axios.post(`/cash-floats/${id}/topup`, data),
  getTopupRequests: (params?: any) => axios.get("/cash-floats/topup-requests", { params }),
  approveTopup: (topupId: number, data?: { approved_amount?: number; note?: string }) =>
    axios.put(`/cash-floats/topup-requests/${topupId}/approve`, data || {}),
  rejectTopup: (topupId: number, data?: { note?: string }) =>
    axios.put(`/cash-floats/topup-requests/${topupId}/reject`, data || {}),

  // Level 3 — cash drops
  recordDrop: (id: number, data: { amount: number; reason?: string }) =>
    axios.post(`/cash-floats/${id}/drop`, data),
  getDrops: (id: number) => axios.get(`/cash-floats/${id}/drops`),

  // Level 3 — alert config & logs
  getAlertConfig: () => axios.get("/cash-floats/alert-config"),
  saveAlertConfig: (data: any) => axios.put("/cash-floats/alert-config", data),
  getAlertLogs: (params?: any) => axios.get("/cash-floats/alert-logs", { params }),
  acknowledgeAlert: (alertId: number) => axios.put(`/cash-floats/alert-logs/${alertId}/ack`),
};

export const saleApi = {
  getAll: (params?: any) => axios.get("/sales", { params }),
  getById: (id: number) => axios.get(`/sales/${id}`),
  getPaymentStatuses: () => axios.get("/sales/payment-statuses"),
  getPaymentTypes: () => axios.get("/sales/payment-types"),
  create: (data: any) => axios.post("/sales", data),
  cancel: (id: number, data?: { description?: string }) =>
    axios.put(`/sales/${id}/cancel`, data || {}),
  updatePayment: (id: number, data: any) =>
    axios.put(`/sales/${id}/payment`, data),
  getSummaryToday: () => axios.get("/sales/summary/today"),
  getProfitSummary: (params?: { date_from?: string; date_to?: string }) =>
    axios.get("/sales/summary/profit", { params }),
  getSummaryByDate: (params?: { from?: string; to?: string }) =>
    axios.get("/sales/summary/by-date", { params }),
  getTopProducts: (params?: { limit?: number; date_from?: string; date_to?: string; sort_by?: "revenue" | "qty" }) =>
    axios.get("/sales/summary/top-products", { params }),
  // Cart (POS)
  createCart: () => axios.post("/sales/cart"),
  getCart: (uuid: string) => axios.get(`/sales/cart/${uuid}`),
  addToCart: (uuid: string, data: any) => axios.post(`/sales/cart/${uuid}/items`, data),
  removeCartItem: (uuid: string, itemId: number) =>
    axios.delete(`/sales/cart/${uuid}/items/${itemId}`),
  clearCart: (uuid: string) => axios.delete(`/sales/cart/${uuid}`),
};

export const refundApi = {
  // Get a paid POS bill ready for refund (validates eligibility + remaining qty)
  getBill: (saleItemId: number) => axios.get(`/refunds/bill/${saleItemId}`),
  getStats: (params?: { date_from?: string; date_to?: string }) =>
    axios.get("/refunds/stats", { params }),
  getAll: (params?: any) => axios.get("/refunds", { params }),
  getById: (id: number) => axios.get(`/refunds/${id}`),
  create: (data: {
    sale_item_id: number;
    refund_type: "full" | "partial";
    reason: "defective" | "wrong_item" | "customer_request" | "other";
    reason_note?: string;
    refund_method: "cash" | "transfer" | "store_credit";
    refund_reference?: string;
    return_to_stock?: boolean;
    items: { sale_item_detail_id: number; quantity_refunded: number }[];
  }) => axios.post("/refunds", data),
  receiptUrl: (id: number) => `/refunds/${id}/receipt`,
};

export const pdfApi = {
  saleReceipt: (id: number) => `/pdf/sales/${id}/receipt`,
  orderInvoice: (id: number) => `/pdf/orders/${id}/invoice`,
  shiftReport: (id: number) => `/pdf/cash-floats/${id}/report`,
  /** Fetch PDF with Bearer token, open blob in new tab */
  openPdf: async (path: string) => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    try {
      const res = await fetch(`${apiUrl}${path}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("ດາວໂຫຼດ PDF ລົ້ມເຫລວ");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (e: any) {
      alert(e.message || "ດາວໂຫຼດ PDF ລົ້ມເຫລວ");
    }
  },
};

export const reportApi = {
  getDashboard: () => axios.get("/reports/dashboard"),
  getTopProducts: (limit = 5) =>
    axios.get("/reports/top-products", { params: { limit } }),
};

export const membershipApi = {
  getTiers:        () => axios.get("/membership/tiers"),
  getSettings:     () => axios.get("/membership/settings"),
  search:          (q: string) => axios.get("/membership/search", { params: { q } }),
  calcRedeem:      (points: number) => axios.get("/membership/calc-redeem", { params: { points } }),
  getPointsHistory:(id: number, params?: any) => axios.get(`/membership/customers/${id}/points-history`, { params }),
  recalcTiers:     () => axios.post("/membership/recalc-tiers"),
};

export const settingsApi = {
  get: () => axios.get("/settings"),
  update: (data: { vat_enabled: number; vat_inclusive: number }) =>
    axios.put("/settings", data),
  getVatTypes: () => axios.get("/settings/vat-types"),
};

// ============================================================
// Management System APIs
// ============================================================
export const employeeReportApi = {
  getSalesByEmployee: (params?: any) => axios.get("/reports/sales-by-employee", { params }),
  getMyShift: () => axios.get("/reports/my-shift"),
  getLeaderboard: (params?: any) => axios.get("/reports/leaderboard", { params }),
  getDailySummary: (params?: any) => axios.get("/reports/daily-summary", { params }),
  getEmployeeSales: (id: number, params?: any) => axios.get(`/reports/employee/${id}/sales`, { params }),
};

export const stockTakeApi = {
  getAll: (params?: any) => axios.get("/stock-takes", { params }),
  getById: (id: number) => axios.get(`/stock-takes/${id}`),
  create: (data: any) => axios.post("/stock-takes", data),
  updateCount: (id: number, data: { detail_id: number; actual_quantity: number }) =>
    axios.put(`/stock-takes/${id}/count`, data),
  complete: (id: number) => axios.put(`/stock-takes/${id}/complete`),
  applyAdjustments: (id: number) => axios.put(`/stock-takes/${id}/apply`),
};

export const alertApi = {
  getLowStock: (params?: any) => axios.get("/alerts/low-stock", { params }),
  getExpiring: (params?: any) => axios.get("/alerts/expiring", { params }),
  getUrgentRequests: () => axios.get("/alerts/urgent-requests"),
  getSummary: () => axios.get("/alerts/summary"),
  getConfigs: () => axios.get("/alerts/configs"),
  upsertConfig: (data: any) => axios.post("/alerts/configs", data),
};

// Enhanced requestApi (adds workflow actions)
export const requestWorkflowApi = {
  getAll: (params?: any) => axios.get("/requests", { params }),
  getStats: () => axios.get("/requests/stats"),
  getById: (id: number) => axios.get(`/requests/${id}`),
  create: (data: any) => axios.post("/requests", data),
  createUrgent: (data: any) => axios.post("/requests/urgent", data),
  approve: (id: number, data?: any) => axios.put(`/requests/${id}/approve`, data || {}),
  reject: (id: number, data: { reason: string }) => axios.put(`/requests/${id}/reject`, data),
  startPicking: (id: number) => axios.put(`/requests/${id}/start-picking`),
  completePicking: (id: number, data: { picked_items: any[] }) => axios.put(`/requests/${id}/complete-picking`, data),
  receive: (id: number, data?: { notes?: string }) => axios.put(`/requests/${id}/receive`, data || {}),
  cancel: (id: number, data?: { reason?: string }) => axios.put(`/requests/${id}/cancel`, data || {}),
};

// Enhanced movementApi
export const movementDetailApi = {
  getAll: (params?: any) => axios.get("/movements", { params }),
  getById: (id: number) => axios.get(`/movements/${id}`),
  getTypes: () => axios.get("/movements/types"),
  getByProduct: (productId: number, params?: any) => axios.get(`/movements/product/${productId}`, { params }),
  getByReference: (type: string, id: number) => axios.get(`/movements/reference/${type}/${id}`),
};

// ============================================
// Pricing
// ============================================
export const pricingApi = {
  getProductPricing: (productId: number) => axios.get(`/pricing/product/${productId}`),
  calculatePrice: (data: any) => axios.post("/pricing/calculate", data),
  saveBasePrices: (productId: number, prices: any[]) => axios.post(`/pricing/product/${productId}/base-prices`, { prices }),
  deleteSalePrice: (productId: number, priceId: number) => axios.delete(`/pricing/product/${productId}/base-prices/${priceId}`),
  saveGroupPrices: (productId: number, prices: any[]) => axios.post(`/pricing/product/${productId}/group-prices`, { prices }),
  saveQuantityPrices: (productId: number, prices: any[]) => axios.post(`/pricing/product/${productId}/quantity-prices`, { prices }),
  getCustomerGroups: () => axios.get("/pricing/customer-groups"),
  createCustomerGroup: (data: any) => axios.post("/pricing/customer-groups", data),
  updateCustomerGroup: (id: number, data: any) => axios.put(`/pricing/customer-groups/${id}`, data),
  deleteCustomerGroup: (id: number) => axios.delete(`/pricing/customer-groups/${id}`),
};

// ============================================
// Promotions
// ============================================
export const promotionApi = {
  getAll: (params?: any) => axios.get("/promotions", { params }),
  getStats: () => axios.get("/promotions/stats"),
  getActiveNow: (branchId?: number) => axios.get("/promotions/active", { params: branchId ? { branch_id: branchId } : {} }),
  getById: (id: number) => axios.get(`/promotions/${id}`),
  create: (data: any) => axios.post("/promotions", data),
  update: (id: number, data: any) => axios.put(`/promotions/${id}`, data),
  toggle: (id: number) => axios.put(`/promotions/${id}/toggle`),
  remove: (id: number) => axios.delete(`/promotions/${id}`),
};

// ============================================
// Expiry Management
// ============================================
export const expiryApi = {
  getRules: () => axios.get("/expiry/rules"),
  saveRule: (data: any) => axios.post("/expiry/rules", data),
  deleteRule: (id: number) => axios.delete(`/expiry/rules/${id}`),
  getProducts: (params?: any) => axios.get("/expiry/products", { params }),
  getSummary: () => axios.get("/expiry/summary"),
  getLog: (params?: any) => axios.get("/expiry/log", { params }),
  writeOff: (data: any) => axios.post("/expiry/write-off", data),
  runAutoPromo: () => axios.post("/expiry/run-auto-promo"),
  updateStatuses: () => axios.post("/expiry/update-statuses"),
};
