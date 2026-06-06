export const APP_NAME = "POS Malin Store";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const ROLES = {
  ADMIN: 1,
  MANAGER: 2,
  SALES: 3,
  WAREHOUSE: 4,
  CUSTOMER: 5,
} as const;

export const PAYMENT_TYPES = {
  CASH: 1,
  CREDIT_CARD: 2,
  BANK_TRANSFER: 3,
  QR_CODE: 4,
} as const;

export const PAYMENT_STATUS = {
  PAID: 1,
  UNPAID: 2,
  PARTIAL: 3,
} as const;

export const REQUEST_STATUS = {
  PENDING: 1,
  APPROVED: 2,
  REJECTED: 3,
  COMPLETED: 4,
} as const;

export const STATUS_COLORS: Record<number, string> = {
  1: "bg-green-100 text-green-700 border-green-200",
  2: "bg-yellow-100 text-yellow-700 border-yellow-200",
  3: "bg-red-100 text-red-700 border-red-200",
  4: "bg-blue-100 text-blue-700 border-blue-200",
};
