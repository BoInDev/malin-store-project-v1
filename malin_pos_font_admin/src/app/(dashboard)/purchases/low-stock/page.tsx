"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  AlertTriangle, Plus, RefreshCcw, ChevronDown, ChevronRight,
} from "lucide-react";
import { purchaseApi, warehouseApi } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatNumber, formatCurrency } from "@/lib/utils";
import type { LowStockItem } from "@/types/purchase";

export default function LowStockPage() {
  const router = useRouter();
  const [warehouseId, setWarehouseId] = useState<string>("");
  const [threshold, setThreshold] = useState("10");
  const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set());

  const { data: warehouses } = useQuery({
    queryKey: ["warehouses-all"],
    queryFn: () => warehouseApi.getAll().then((r) => r.data.data ?? []),
  });

  const {
    data: items,
    isLoading,
    refetch,
    isFetching,
  } = useQuery<LowStockItem[]>({
    queryKey: ["low-stock", warehouseId, threshold],
    queryFn: () =>
      purchaseApi
        .getLowStock({
          warehouse_id: warehouseId || undefined,
          threshold: parseInt(threshold) || 10,
        })
        .then((r) => r.data.data ?? []),
  });

  const toggleItem = (id: number) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (!items) return;
    if (selectedItems.size === items.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(items.map((i) => i.item_product_id)));
    }
  };

  const handleCreatePO = () => {
    // Navigate to new PO page with pre-selected items via query string
    const ids = Array.from(selectedItems).join(",");
    router.push(`/purchases/new?product_ids=${ids}&warehouse_id=${warehouseId}`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            ສິນຄ້າໃກ້ໝົດ
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            ສິນຄ້າທີ່ຈຳນວນຮ້ານຄ້ານ້ອຍກວ່າ threshold — ແນະນຳໃຫ້ສັ່ງຊື້
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCcw className={`h-4 w-4 mr-1 ${isFetching ? "animate-spin" : ""}`} />
            ໂຫລດໃໝ່
          </Button>
          {selectedItems.size > 0 && (
            <Button size="sm" onClick={handleCreatePO}>
              <Plus className="h-4 w-4 mr-1" />
              ສ້າງ PO ({selectedItems.size} ລາຍການ)
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-3">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <Label className="text-xs">ຄັງສິນຄ້າ</Label>
              <Select value={warehouseId || "all"} onValueChange={(v) => setWarehouseId(v === "all" ? "" : v)}>
                <SelectTrigger className="h-9 w-44 mt-1">
                  <SelectValue placeholder="ທຸກຄັງ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ທຸກຄັງ</SelectItem>
                  {(warehouses ?? []).map((w: any) => (
                    <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>
                      {w.warehouse_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Threshold (ໜ່ວຍ)</Label>
              <Input
                type="number"
                min={1}
                className="h-9 w-24 mt-1"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              ພົບ <strong>{items?.length ?? 0}</strong> ລາຍການ
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Results table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground">
              ກຳລັງໂຫລດ...
            </div>
          ) : !items || items.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-muted-foreground">
              <AlertTriangle className="h-10 w-10 opacity-30 mb-2" />
              <p className="text-sm">ບໍ່ມີສິນຄ້າທີ່ໃກ້ໝົດ</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 text-left w-8">
                      <input
                        type="checkbox"
                        checked={selectedItems.size === items.length}
                        onChange={toggleAll}
                        className="rounded"
                      />
                    </th>
                    <th className="px-3 py-2 text-left">ສິນຄ້າ</th>
                    <th className="px-3 py-2 text-left">ຄັງ</th>
                    <th className="px-3 py-2 text-right">ຈຳນວນ</th>
                    <th className="px-3 py-2 text-left">ຜູ້ສະໜອງ</th>
                    <th className="px-3 py-2 text-right">ລາຄາຊື້ຫລ້າສຸດ</th>
                    <th className="px-3 py-2 text-center">ອັດຕາ</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const isSelected = selectedItems.has(item.item_product_id);
                    const ratio = item.total_quantity / parseInt(threshold);
                    const level = ratio <= 0.3 ? "critical" : ratio <= 0.6 ? "low" : "ok";
                    return (
                      <tr
                        key={item.item_product_id}
                        className={`border-t cursor-pointer hover:bg-muted/30 ${isSelected ? "bg-blue-50" : ""}`}
                        onClick={() => toggleItem(item.item_product_id)}
                      >
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleItem(item.item_product_id)}
                            onClick={(e) => e.stopPropagation()}
                            className="rounded"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <p className="font-medium">{item.item_product_name}</p>
                          {item.item_product_code && (
                            <p className="text-xs text-muted-foreground font-mono">{item.item_product_code}</p>
                          )}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">{item.warehouse_name ?? "—"}</td>
                        <td className="px-3 py-2 text-right">
                          <span
                            className={`font-bold ${
                              level === "critical" ? "text-red-600" : level === "low" ? "text-orange-500" : "text-yellow-600"
                            }`}
                          >
                            {formatNumber(item.total_quantity)}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">{item.supplier_name ?? "—"}</td>
                        <td className="px-3 py-2 text-right">
                          {item.last_unit_cost ? formatCurrency(item.last_unit_cost) : "—"}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center justify-center">
                            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  level === "critical" ? "bg-red-500" : level === "low" ? "bg-orange-400" : "bg-yellow-400"
                                }`}
                                style={{ width: `${Math.min(100, ratio * 100)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selection summary bar */}
      {selectedItems.size > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground rounded-full px-6 py-3 flex items-center gap-3 shadow-lg z-50">
          <span className="text-sm font-medium">ເລືອກ {selectedItems.size} ລາຍການ</span>
          <Button
            size="sm"
            variant="secondary"
            className="rounded-full h-8"
            onClick={handleCreatePO}
          >
            <Plus className="h-3 w-3 mr-1" />
            ສ້າງ PO
          </Button>
          <button
            className="text-primary-foreground/70 hover:text-primary-foreground"
            onClick={() => setSelectedItems(new Set())}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
