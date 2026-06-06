import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================
// Format ສະກຸນເງິນ LAK
// ============================================
export function formatCurrency(value: number | string, currency = "LAK"): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "0";

  if (currency === "LAK") {
    return new Intl.NumberFormat("lo-LA").format(num) + " ກີບ";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(num);
}

// ============================================
// Format ຕົວເລກ
// ============================================
export function formatNumber(value: number | string): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "0";
  return new Intl.NumberFormat("lo-LA").format(num);
}

// ============================================
// Format ວັນທີ
// ============================================
export function formatDate(date: string | Date, format: "short" | "long" | "datetime" = "short"): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "-";

  if (format === "long") {
    return d.toLocaleDateString("lo-LA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
  if (format === "datetime") {
    return d.toLocaleDateString("lo-LA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return d.toLocaleDateString("lo-LA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

// ============================================
// Image URL helper
// ============================================
export function getImageUrl(filename: string | null | undefined, folder = "products"): string {
  if (!filename) return "";
  if (filename.startsWith("http")) return filename;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "";
  return `${baseUrl}/uploads/${folder}/${filename}`;
}

// ============================================
// Truncate text
// ============================================
export function truncate(text: string, length = 50): string {
  if (!text) return "";
  return text.length > length ? text.substring(0, length) + "..." : text;
}
