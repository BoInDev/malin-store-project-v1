"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Package, Warehouse, Search } from "lucide-react";
import { stockApi, warehouseApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatNumber } from "@/lib/utils";

type FilterMode = "all" | "low" | "out";

export default function StockReportPage() {
  const [search,      setSearch]      = useState("");
  const [warehouseId, setWarehouseId] = useState<string>("all");
  const [filterMode,  setFilterMode]  = useState<FilterMode>("all");

  // Warehouse list for filter dropdown
  const { data: warehouses } = useQuery({
    queryKey: ["warehouses-all"],
    queryFn: () => warehouseApi.getAll({ limit: 99 }).then((r) => r.data.data),
  });

  // Stock data — paginated with search + warehouse filter
  const { data: stockRaw, isLoading } = useQuery({
    queryKey: ["stock-report", search, warehouseId],
    queryFn: () =>
      stockApi
        .getAll({
          limit: 999,
          search: search || undefined,
          warehouse_id: warehouseId !== "all" ? warehouseId : undefined,
        })
        .then((r) => {
          // controller returns either paginationResponse (with data array) or successResponse (array direct)
          const payload = r.data.data;
          return Array.isArray(payload) ? payload : payload;
        }),
  });

  const data: any[] = Array.isArray(stockRaw) ? stockRaw : [];

  // Use per-product min_stock_alert (fallback 0 = no alert configured)
  const isLow = (s: any) => {
    const min = parseFloat(s.product?.min_stock_alert ?? 0);
    const qty = parseFloat(s.total_quantity ?? 0);
    return qty > 0 && (min > 0 ? qty <= min : qty < 10);
  };
  const isOut     = (s: any) => parseFloat(s.total_quantity ?? 0) <= 0;

  const total     = data.length;
  const lowStock  = data.filter(isLow).length;
  const outStock  = data.filter(isOut).length;

  const displayData =
    filterMode === "low" ? data.filter(isLow) :
    filterMode === "out" ? data.filter(isOut) :
    data;

  const toggleFilter = (mode: FilterMode) =>
    setFilterMode((prev) => (prev === mode ? "all" : mode));

  const columns: Column<any>[] = [
    {
      key: "product",
      header: "ສິນຄ້າ",
      render: (r) => (
        <div>
          <p className="font-medium">{r.product?.item_name ?? "—"}</p>
          <p className="text-xs text-muted-foreground">{r.product?.item_code ?? ""}</p>
        </div>
      ),
    },
    {
      key: "warehouse",
      header: "ສາງ",
      render: (r) => r.warehouse?.warehouse_name ?? "—",
    },
    {
      key: "min_stock_alert",
      header: "ຂັ້ນຕ່ຳ",
      render: (r) => {
        const min = parseFloat(r.product?.min_stock_alert ?? 0);
        return min > 0
          ? <span className="text-muted-foreground text-sm">{formatNumber(min)}</span>
          : <span className="text-xs text-muted-foreground">—</span>;
      },
    },
    {
      key: "total_quantity",
      header: "ສະຕ໋ອກ",
      render: (r) => {
        const qty = parseFloat(r.total_quantity ?? 0);
        const low = isLow(r);
        const out = isOut(r);
        return (
          <div className="flex items-center gap-2">
            <span className={`font-semibold ${out ? "text-red-600" : low ? "text-orange-500" : ""}`}>
              {formatNumber(qty)}
            </span>
            {out && <Badge variant="destructive" className="text-xs">ໝົດ</Badge>}
            {!out && low && (
              <Badge variant="warning" className="gap-1 text-xs">
                <AlertTriangle className="h-3 w-3" /> ໃກ້ໝົດ
              </Badge>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="ລາຍງານສະຕ໋ອກ" description="ສະຫຼຸບສິນຄ້າໃນສາງ" />

      {/* Summary cards — clickable to filter */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button onClick={() => toggleFilter("all")} className="text-left">
          <Card className={`transition-colors ${filterMode === "all" ? "border-blue-400 bg-blue-50" : "hover:bg-muted/50"}`}>
            <CardContent className="p-6 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Package className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">ລາຍການທັງໝົດ</p>
                <p className="text-2xl font-bold">{formatNumber(total)}</p>
              </div>
            </CardContent>
          </Card>
        </button>

        <button onClick={() => toggleFilter("low")} className="text-left">
          <Card className={`transition-colors ${filterMode === "low" ? "border-yellow-400 bg-yellow-50" : "hover:bg-muted/50 cursor-pointer"}`}>
            <CardContent className="p-6 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-100 text-yellow-600">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">ໃກ້ໝົດ {filterMode === "low" && <span className="text-xs text-yellow-600">(ກຳລັງກອງ)</span>}</p>
                <p className="text-2xl font-bold text-yellow-600">{lowStock}</p>
              </div>
            </CardContent>
          </Card>
        </button>

        <button onClick={() => toggleFilter("out")} className="text-left">
          <Card className={`transition-colors ${filterMode === "out" ? "border-red-400 bg-red-50" : "hover:bg-muted/50 cursor-pointer"}`}>
            <CardContent className="p-6 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <Warehouse className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">ໝົດສະຕ໋ອກ {filterMode === "out" && <span className="text-xs text-red-600">(ກຳລັງກອງ)</span>}</p>
                <p className="text-2xl font-bold text-red-600">{outStock}</p>
              </div>
            </CardContent>
          </Card>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label>ຄົ້ນຫາສິນຄ້າ</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9 w-56"
              placeholder="ຊື່, ລະຫັດ, barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1">
          <Label>ສາງ</Label>
          <Select value={warehouseId} onValueChange={setWarehouseId}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="ທຸກສາງ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">ທຸກສາງ</SelectItem>
              {(warehouses || []).map((w: any) => (
                <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>
                  {w.warehouse_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table — sorted low→high by backend */}
      <DataTable columns={columns} data={displayData} loading={isLoading} />
    </div>
  );
}
