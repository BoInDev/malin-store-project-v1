// Socket.io Event Constants
export const EVENTS = {
  // Client → Server
  JOIN_ROOM: "join:room",

  // Server → Client: Customer Orders
  ORDER_NEW: "order:new",
  ORDER_CONFIRMED: "order:confirmed",
  ORDER_SHIPPING: "order:shipping",
  ORDER_DELIVERED: "order:delivered",
  ORDER_CANCELLED: "order:cancelled",

  // Server → Client: Stock & Sales
  STOCK_LOW: "stock:low",
  SALE_NEW: "sale:new",

  // Server → Client: Alerts & Reports
  EXPIRY_ALERT_BATCH: "expiry:alert-batch",
  DAILY_SUMMARY: "daily:summary",

  // Server → Client: Stock Requests (ໃບເບີກ)
  REQUEST_NEW: "request:new",
  REQUEST_APPROVED: "request:approved",
  REQUEST_REJECTED: "request:rejected",
  REQUEST_PICKING: "request:picking",
  REQUEST_READY: "request:ready",
  REQUEST_COMPLETED: "request:completed",
  REQUEST_CANCELLED: "request:cancelled",

  // Server → Client: Cash Float
  CASH_FLOAT_LOW: "cash:low",
  CASH_FLOAT_HIGH: "cash:high",
  CASH_TOPUP_REQUESTED: "cash:topup_requested",
  CASH_TOPUP_APPROVED: "cash:topup_approved",
  CASH_TOPUP_REJECTED: "cash:topup_rejected",
  CASH_DROP: "cash:drop",
};

// Room names
export const ROOMS = {
  ADMIN: "admin",
  CUSTOMER: (id) => `customer:${id}`,
};
