"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { adminOrderApi, warehouseApi } from "@/api";
import { formatCurrency } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface OrderDetail {
  item_product_id: number;
  quantity: number;
  total_price: number;
  product: { item_name: string };
}

interface ConfirmOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: { sale_item_id: number; sale_bill_number: string; details: OrderDetail[] } | null;
}

export function ConfirmOrderDialog({ open, onOpenChange, order }: ConfirmOrderDialogProps) {
  const [warehouseId, setWarehouseId] = useState<string>("");
  const queryClient = useQueryClient();

  const {
    data: warehousesData,
    isLoading: loadingWarehouses,
    isError: warehouseError,
    refetch: refetchWarehouses,
  } = useQuery({
    queryKey: ["warehouses-list"],
    queryFn: () => warehouseApi.getAll().then((r) => r.data),
    enabled: open,
    retry: 2,
    retryDelay: 1000,
  });

  const confirmMutation = useMutation({
    mutationFn: () =>
      adminOrderApi.confirm(order!.sale_item_id, { warehouse_id: parseInt(warehouseId) }),
    onSuccess: () => {
      toast.success("ຢືນຢັນຄຳສັ່ງສຳເລັດ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      onOpenChange(false);
      setWarehouseId("");
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      onOpenChange(false);
      setWarehouseId("");
    },
  });

  const handleConfirm = () => {
    if (!warehouseId) {
      toast.error("ກະລຸນາເລືອກຄັງສິນຄ້າ");
      return;
    }
    confirmMutation.mutate();
  };

  const warehouses = warehousesData?.data || warehousesData || [];

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) setWarehouseId(""); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <CheckCircle2 className="h-6 w-6 text-blue-600" />
          </div>
          <DialogTitle className="text-center">ຢືນຢັນຄຳສັ່ງຊື້</DialogTitle>
          <DialogDescription className="text-center">
            ໃບບິນ: <span className="font-medium text-foreground">{order?.sale_bill_number}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Warehouse select */}
          <div className="space-y-1.5">
            <Label>ຄັງສິນຄ້າທີ່ຈ່າຍສິນຄ້າ</Label>
            {loadingWarehouses ? (
              <div className="flex h-10 items-center justify-center rounded-md border">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            ) : warehouseError ? (
              <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                <span className="flex-1">ໂຫຼດຄັງສິນຄ້າບໍ່ສຳເລັດ</span>
                <button
                  type="button"
                  onClick={() => refetchWarehouses()}
                  className="text-xs font-medium underline hover:no-underline"
                >
                  ລອງໃໝ່
                </button>
              </div>
            ) : (
              <Select value={warehouseId} onValueChange={setWarehouseId}>
                <SelectTrigger>
                  <SelectValue placeholder="ເລືອກຄັງສິນຄ້າ..." />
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
          </div>

          {/* Items summary */}
          {order?.details && order.details.length > 0 && (
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="mb-2 text-xs font-medium text-muted-foreground">ສິນຄ້າທີ່ຕ້ອງຈ່າຍ:</p>
              <div className="space-y-1">
                {order.details.map((d, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{d.product?.item_name}</span>
                    <span className="font-medium">×{d.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warning */}
          <div className="flex gap-2 rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>ລະບົບຈະຕັດ stock ຈາກຄັງທີ່ເລືອກ. ກວດສອບ stock ກ່ອນຢືນຢັນ.</p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={confirmMutation.isPending}>
            ຍົກເລີກ
          </Button>
          <Button onClick={handleConfirm} disabled={confirmMutation.isPending || !warehouseId}>
            {confirmMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            ຢືນຢັນຄຳສັ່ງ
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
