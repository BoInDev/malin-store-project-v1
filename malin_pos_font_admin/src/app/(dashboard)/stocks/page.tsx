"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller, useWatch } from "react-hook-form";
import { Plus, Loader2, AlertTriangle, Package } from "lucide-react";
import { toast } from "sonner";
import { stockApi, warehouseApi, productApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import { formatNumber } from "@/lib/utils";

// ─── Adjust Dialog ─────────────────────────────────────────────
function AdjustDialog({
  open,
  onClose,
  warehouses,
  products,
}: {
  open: boolean;
  onClose: () => void;
  warehouses: any[];
  products: any[];
}) {
  const qc = useQueryClient();
  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<any>();

  const watchedWarehouseId = useWatch({ control, name: "warehouse_id" });
  const watchedProductId   = useWatch({ control, name: "product_id" });

  // Fetch all stocks for selected warehouse to show current qty
  const { data: warehouseStocks } = useQuery({
    queryKey: ["stocks-for-warehouse", watchedWarehouseId],
    queryFn: () =>
      stockApi.getAll({ warehouse_id: watchedWarehouseId }).then((r) => {
        const payload = r.data.data;
        return Array.isArray(payload) ? payload : [];
      }),
    enabled: !!watchedWarehouseId,
  });

  const currentStock = warehouseStocks?.find(
    (s: any) => s.product_id === watchedProductId || s.product?.item_product_id === watchedProductId
  );
  const currentQty = currentStock ? parseFloat(currentStock.total_quantity) : null;

  const adjustMutation = useMutation({
    mutationFn: (values: any) =>
      stockApi.adjust({
        warehouse_id: values.warehouse_id,
        product_id:   values.product_id,
        quantity:     parseFloat(values.quantity),
        description:  values.description,
      }),
    onSuccess: () => {
      toast.success("ປັບຍອດສະຕ໋ອກສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["stocks"] });
      qc.invalidateQueries({ queryKey: ["movements"] });
      onClose();
      reset();
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ປັບຍອດລົ້ມເຫລວ"),
  });

  const handleClose = () => { onClose(); reset(); };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>ປັບຍອດສະຕ໋ອກ</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit((v) => adjustMutation.mutate(v))} className="space-y-4">
          {/* Warehouse */}
          <div className="space-y-2">
            <Label>ສາງ *</Label>
            <Controller
              control={control}
              name="warehouse_id"
              rules={{ required: "ກະລຸນາເລືອກສາງ" }}
              render={({ field }) => (
                <Select
                  value={field.value ? String(field.value) : ""}
                  onValueChange={(v) => field.onChange(parseInt(v))}
                >
                  <SelectTrigger className={errors.warehouse_id ? "border-destructive" : ""}>
                    <SelectValue placeholder="ເລືອກສາງ" />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses.map((w: any) => (
                      <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>
                        {w.warehouse_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.warehouse_id && (
              <p className="text-xs text-destructive">{String(errors.warehouse_id.message)}</p>
            )}
          </div>

          {/* Product */}
          <div className="space-y-2">
            <Label>ສິນຄ້າ *</Label>
            <Controller
              control={control}
              name="product_id"
              rules={{ required: "ກະລຸນາເລືອກສິນຄ້າ" }}
              render={({ field }) => (
                <Select
                  value={field.value ? String(field.value) : ""}
                  onValueChange={(v) => field.onChange(parseInt(v))}
                >
                  <SelectTrigger className={errors.product_id ? "border-destructive" : ""}>
                    <SelectValue placeholder="ເລືອກສິນຄ້າ" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p: any) => (
                      <SelectItem key={p.item_product_id} value={String(p.item_product_id)}>
                        {p.item_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.product_id && (
              <p className="text-xs text-destructive">{String(errors.product_id.message)}</p>
            )}
          </div>

          {/* Current stock display */}
          {watchedWarehouseId && watchedProductId && (
            <div className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm ${
              currentQty === null
                ? "bg-muted text-muted-foreground"
                : currentQty <= 0
                ? "bg-red-50 border border-red-200 text-red-700"
                : "bg-blue-50 border border-blue-200 text-blue-700"
            }`}>
              <span>ສະຕ໋ອກປັດຈຸບັນ</span>
              <span className="text-lg font-bold">
                {currentQty === null ? "ບໍ່ມີໃນສາງ" : formatNumber(currentQty)}
              </span>
            </div>
          )}

          {/* Quantity */}
          <div className="space-y-2">
            <Label>ຈຳນວນທີ່ປັບ * (+ ເພີ່ມ, − ຫຼຸດ)</Label>
            <Input
              type="number"
              step="any"
              placeholder="ຕົວຢ່າງ: 50 ຫຼື -10"
              className={errors.quantity ? "border-destructive" : ""}
              {...register("quantity", {
                required: "ກະລຸນາປ້ອນຈຳນວນ",
                validate: (v) => parseFloat(v) !== 0 || "ຈຳນວນຕ້ອງບໍ່ເປັນ 0",
              })}
            />
            {errors.quantity && (
              <p className="text-xs text-destructive">{String(errors.quantity.message)}</p>
            )}
          </div>

          {/* Note */}
          <div className="space-y-2">
            <Label>ໝາຍເຫດ</Label>
            <Textarea placeholder="ເຫດຜົນການປັບຍອດ..." {...register("description")} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              ຍົກເລີກ
            </Button>
            <Button type="submit" disabled={adjustMutation.isPending}>
              {adjustMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
              ປັບຍອດ
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ──────────────────────────────────────────────────
export default function StocksPage() {
  const [page, setPage]                   = useState(1);
  const [search, setSearch]               = useState("");
  const debouncedSearch                   = useDebounce(search);
  const [filterWarehouse, setFilterWarehouse] = useState<string>("all");
  const [lowStockOnly, setLowStockOnly]   = useState(false);
  const [adjustOpen, setAdjustOpen]       = useState(false);

  const { data: warehouses } = useQuery({
    queryKey: ["warehouses", "all"],
    queryFn: () => warehouseApi.getAll().then((r) => r.data.data),
  });

  const { data: products } = useQuery({
    queryKey: ["products", "all-list"],
    queryFn: () => productApi.getAll({ limit: 999 }).then((r) => r.data.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["stocks", page, debouncedSearch, filterWarehouse, lowStockOnly],
    queryFn: () =>
      stockApi
        .getAll({
          page,
          limit: 10,
          search: debouncedSearch,
          warehouse_id: filterWarehouse !== "all" ? filterWarehouse : undefined,
          low_stock: lowStockOnly ? "true" : undefined,
        })
        .then((r) => r.data),
  });

  const columns: Column<any>[] = [
    {
      key: "product",
      header: "ສິນຄ້າ",
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
            <Package className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">{r.product?.item_name}</p>
            <p className="text-xs text-muted-foreground">{r.product?.item_code}</p>
          </div>
        </div>
      ),
    },
    {
      key: "warehouse",
      header: "ສາງ",
      render: (r) => r.warehouse?.warehouse_name || "—",
    },
    {
      key: "total_quantity",
      header: "ຍອດສະຕ໋ອກ",
      render: (r) => {
        const qty      = parseFloat(r.total_quantity ?? 0);
        const minAlert = parseFloat(r.product?.min_stock_alert ?? 0);
        const isOut    = qty <= 0;
        const isLow    = qty > 0 && (minAlert > 0 ? qty <= minAlert : qty < 10);
        return (
          <div className="flex items-center gap-2">
            <span className={`font-semibold ${isOut ? "text-red-600" : isLow ? "text-orange-500" : ""}`}>
              {formatNumber(qty)}
            </span>
            {isOut && (
              <Badge variant="destructive" className="gap-1 text-xs">
                <AlertTriangle className="h-3 w-3" /> ໝົດ
              </Badge>
            )}
            {!isOut && isLow && (
              <Badge variant="warning" className="gap-1 text-xs">
                <AlertTriangle className="h-3 w-3" /> ໃກ້ໝົດ
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: "unit",
      header: "ຫົວໜ່ວຍ",
      render: (r) => r.product?.packType?.item_pack_type_name || "—",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="ສະຕ໋ອກ"
        description="ກວດສອບ ແລະ ປັບຍອດສະຕ໋ອກສິນຄ້າ"
        action={{
          label: "ປັບຍອດສະຕ໋ອກ",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => setAdjustOpen(true),
        }}
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="ຄົ້ນຫາສິນຄ້າ..." />
        <Select value={filterWarehouse} onValueChange={setFilterWarehouse}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="ທຸກສາງ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ທຸກສາງ</SelectItem>
            {warehouses?.map((w: any) => (
              <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>
                {w.warehouse_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant={lowStockOnly ? "default" : "outline"}
          onClick={() => { setLowStockOnly((v) => !v); setPage(1); }}
        >
          <AlertTriangle className="h-4 w-4 mr-1" />
          ສະຕ໋ອກໃກ້ໝົດ
        </Button>
      </div>

      <DataTable columns={columns} data={data?.data || []} loading={isLoading} />

      {data?.pagination && (
        <Pagination
          currentPage={data.pagination.currentPage}
          totalPages={data.pagination.totalPages}
          totalItems={data.pagination.totalItems}
          limit={data.pagination.limit}
          onPageChange={setPage}
        />
      )}

      <AdjustDialog
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        warehouses={warehouses || []}
        products={products || []}
      />
    </div>
  );
}
