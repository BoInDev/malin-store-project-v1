"use client";

import { useSearchParams } from "next/navigation";
import { PurchaseForm } from "@/components/purchase/PurchaseForm";

export default function NewPurchasePage() {
  const params = useSearchParams();

  const productIds = params.get("product_ids")
    ?.split(",")
    .map(Number)
    .filter((n) => n > 0) ?? [];

  const warehouseId = params.get("warehouse_id")
    ? parseInt(params.get("warehouse_id")!)
    : undefined;

  return (
    <PurchaseForm
      mode="create"
      defaultProductIds={productIds.length > 0 ? productIds : undefined}
      defaultWarehouseId={warehouseId}
    />
  );
}
