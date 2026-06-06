"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Undo2, AlertTriangle, Loader2 } from "lucide-react";
import { refundApi } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency, formatDate } from "@/lib/utils";
import type {
  RefundBill,
  RefundMethod,
  RefundReason,
} from "@/types/refund";
import { REFUND_REASON_LABELS, REFUND_METHOD_LABELS } from "@/types/refund";

interface RefundDialogProps {
  saleItemId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function RefundDialog({
  saleItemId,
  open,
  onOpenChange,
  onSuccess,
}: RefundDialogProps) {
  const qc = useQueryClient();
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [reason, setReason] = useState<RefundReason>("customer_request");
  const [reasonNote, setReasonNote] = useState("");
  const [refundMethod, setRefundMethod] = useState<RefundMethod>("cash");
  const [refundReference, setRefundReference] = useState("");
  const [returnToStock, setReturnToStock] = useState(true);

  const {
    data: bill,
    isLoading,
    error,
  } = useQuery<RefundBill>({
    queryKey: ["refund-bill", saleItemId],
    queryFn: () => refundApi.getBill(saleItemId!).then((r) => r.data.data),
    enabled: open && !!saleItemId,
    retry: false,
  });

  // Reset form whenever a new bill loads / dialog opens
  useEffect(() => {
    if (open) {
      setQuantities({});
      setReason("customer_request");
      setReasonNote("");
      setRefundMethod("cash");
      setRefundReference("");
      setReturnToStock(true);
    }
  }, [open, saleItemId]);

  // Defective items are never returned to sellable stock
  useEffect(() => {
    if (reason === "defective") setReturnToStock(false);
  }, [reason]);

  const setQty = (detailId: number, value: number, max: number) => {
    const clamped = Math.max(0, Math.min(value, max));
    setQuantities((prev) => ({ ...prev, [detailId]: clamped }));
  };

  const selectedItems = useMemo(
    () =>
      Object.entries(quantities)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({
          sale_item_detail_id: Number(id),
          quantity_refunded: qty,
        })),
    [quantities]
  );

  const totalRefund = useMemo(() => {
    if (!bill) return 0;
    return bill.details.reduce((sum, d) => {
      const qty = quantities[d.sale_item_detail_id] || 0;
      if (qty <= 0) return sum;
      const discountPerUnit =
        d.quantity > 0 ? Number(d.discount_amount || 0) / Number(d.quantity) : 0;
      return sum + (Number(d.unit_price) - discountPerUnit) * qty;
    }, 0);
  }, [quantities, bill]);

  const isFullRefund = useMemo(() => {
    if (!bill) return false;
    const alreadyRefunded = Number(bill.total_refunded || 0);
    return alreadyRefunded + totalRefund >= Number(bill.grand_total_price);
  }, [bill, totalRefund]);

  const createMut = useMutation({
    mutationFn: () =>
      refundApi.create({
        sale_item_id: saleItemId!,
        refund_type: isFullRefund ? "full" : "partial",
        reason,
        reason_note: reasonNote || undefined,
        refund_method: refundMethod,
        refund_reference: refundReference || undefined,
        return_to_stock: returnToStock,
        items: selectedItems,
      }),
    onSuccess: (res) => {
      toast.success(
        `ຄືນເງິນສຳເລັດ: ${res.data?.data?.refund_number || ""}`
      );
      qc.invalidateQueries({ queryKey: ["refunds"] });
      qc.invalidateQueries({ queryKey: ["refund-stats"] });
      qc.invalidateQueries({ queryKey: ["sales"] });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (e: any) =>
      toast.error(e?.response?.data?.message || "ຄືນເງິນລົ້ມເຫລວ"),
  });

  const canSubmit =
    selectedItems.length > 0 &&
    !createMut.isPending &&
    !(refundMethod === "transfer" && !refundReference.trim());

  const errMsg = (error as any)?.response?.data?.message;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Undo2 className="h-5 w-5" /> ຄືນເງິນ {bill?.sale_bill_number}
          </DialogTitle>
        </DialogHeader>

        {isLoading && (
          <div className="flex items-center justify-center py-10 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin mr-2" /> ກຳລັງໂຫຼດ...
          </div>
        )}

        {errMsg && (
          <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
            <AlertTriangle className="h-4 w-4" /> {errMsg}
          </div>
        )}

        {bill && !errMsg && (
          <div className="space-y-4">
            {/* Bill summary */}
            <div className="grid grid-cols-3 gap-3 rounded-lg bg-muted p-3 text-sm">
              <div>
                <p className="text-muted-foreground">ລູກຄ້າ</p>
                <p className="font-medium">
                  {bill.customer
                    ? `${bill.customer.first_name} ${bill.customer.last_name}`
                    : "ທົ່ວໄປ"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">ວັນທີຂາຍ</p>
                <p className="font-medium">{formatDate(bill.add_date, "datetime")}</p>
              </div>
              <div>
                <p className="text-muted-foreground">ມູນຄ່າບິນ</p>
                <p className="font-medium">{formatCurrency(bill.grand_total_price)}</p>
              </div>
            </div>

            {Number(bill.total_refunded) > 0 && (
              <p className="text-xs text-amber-600">
                ບິນນີ້ຄືນແລ້ວ {formatCurrency(bill.total_refunded)} (
                {bill.refund_status})
              </p>
            )}

            {/* Items */}
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="px-3 py-2 text-left">ສິນຄ້າ</th>
                    <th className="px-2 py-2 text-right">ລາຄາ</th>
                    <th className="px-2 py-2 text-right">ຄືນໄດ້</th>
                    <th className="px-2 py-2 text-center w-28">ຈຳນວນຄືນ</th>
                  </tr>
                </thead>
                <tbody>
                  {bill.details.map((d) => (
                    <tr key={d.sale_item_detail_id} className="border-b">
                      <td className="px-3 py-2">
                        {d.product?.item_name || `#${d.item_product_id}`}
                        <span className="block text-xs text-muted-foreground">
                          {d.product?.item_code}
                        </span>
                      </td>
                      <td className="px-2 py-2 text-right">
                        {formatCurrency(d.unit_price)}
                      </td>
                      <td className="px-2 py-2 text-right">{d.quantity_remaining}</td>
                      <td className="px-2 py-2 text-center">
                        <Input
                          type="number"
                          min={0}
                          max={d.quantity_remaining}
                          step="any"
                          disabled={!d.can_refund}
                          value={quantities[d.sale_item_detail_id] ?? ""}
                          onChange={(e) =>
                            setQty(
                              d.sale_item_detail_id,
                              Number(e.target.value),
                              d.quantity_remaining
                            )
                          }
                          className="h-8 text-right"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Reason + method */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>ສາເຫດ</Label>
                <Select value={reason} onValueChange={(v) => setReason(v as RefundReason)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(REFUND_REASON_LABELS) as RefundReason[]).map((r) => (
                      <SelectItem key={r} value={r}>
                        {REFUND_REASON_LABELS[r]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>ວິທີຄືນເງິນ</Label>
                <Select
                  value={refundMethod}
                  onValueChange={(v) => setRefundMethod(v as RefundMethod)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(REFUND_METHOD_LABELS) as RefundMethod[]).map((m) => (
                      <SelectItem key={m} value={m}>
                        {REFUND_METHOD_LABELS[m]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {refundMethod === "transfer" && (
              <div className="space-y-1">
                <Label>ເລກອ້າງອີງການໂອນ *</Label>
                <Input
                  value={refundReference}
                  onChange={(e) => setRefundReference(e.target.value)}
                  placeholder="ເລກ transaction / slip"
                />
              </div>
            )}

            <div className="space-y-1">
              <Label>ໝາຍເຫດ</Label>
              <Textarea
                value={reasonNote}
                onChange={(e) => setReasonNote(e.target.value)}
                placeholder="ລາຍລະອຽດເພີ່ມເຕີມ (ບໍ່ບັງຄັບ)"
                rows={2}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">ສົ່ງສິນຄ້າຄືນສະຕັອກ</p>
                <p className="text-xs text-muted-foreground">
                  {reason === "defective"
                    ? "ສິນຄ້າເສຍຫາຍ — ບໍ່ສົ່ງຄືນສະຕັອກ"
                    : "ເພີ່ມຈຳນວນຄືນເຂົ້າສະຕັອກ"}
                </p>
              </div>
              <Switch
                checked={returnToStock}
                onCheckedChange={setReturnToStock}
                disabled={reason === "defective"}
              />
            </div>

            {/* Total + submit */}
            <div className="flex items-center justify-between rounded-lg bg-primary/5 p-4">
              <div>
                <p className="text-sm text-muted-foreground">ຍອດຄືນລວມ</p>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(totalRefund)}
                </p>
                {isFullRefund && totalRefund > 0 && (
                  <p className="text-xs text-amber-600">ຄືນເຕັມບິນ (full)</p>
                )}
              </div>
              <Button
                size="lg"
                disabled={!canSubmit}
                onClick={() => createMut.mutate()}
              >
                {createMut.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                ຢືນຢັນຄືນເງິນ
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
