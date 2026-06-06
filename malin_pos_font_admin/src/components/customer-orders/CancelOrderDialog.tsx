"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, AlertTriangle, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { adminOrderApi } from "@/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface CancelOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: { sale_item_id: number; sale_bill_number: string; status_bill_id: number } | null;
}

export function CancelOrderDialog({ open, onOpenChange, order }: CancelOrderDialogProps) {
  const [reason, setReason] = useState("");
  const queryClient = useQueryClient();

  // ຖ້າ confirmed ຫຼື shipping ແລ້ວ → stock ຈະຖືກຄືນ
  const willReverseStock = order && (order.status_bill_id === 2 || order.status_bill_id === 3);

  const cancelMutation = useMutation({
    mutationFn: () =>
      adminOrderApi.cancel(order!.sale_item_id, { reason: reason.trim() || undefined }),
    onSuccess: () => {
      toast.success("ຍົກເລີກຄຳສັ່ງສຳເລັດ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      onOpenChange(false);
      setReason("");
    },
    onError: (e: any) =>
      toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) setReason(""); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <DialogTitle className="text-center">ຍົກເລີກຄຳສັ່ງຊື້</DialogTitle>
          <DialogDescription className="text-center">
            ໃບບິນ: <span className="font-medium text-foreground">{order?.sale_bill_number}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Stock reversal warning */}
          {willReverseStock && (
            <div className="flex gap-2 rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-800">
              <RotateCcw className="h-4 w-4 shrink-0 mt-0.5" />
              <p>
                ຄຳສັ່ງນີ້ຖືກຢືນຢັນແລ້ວ — ລະບົບຈະ<strong>ຄືນ stock ອັດຕະໂນມັດ</strong>ເຂົ້າຄັງ.
              </p>
            </div>
          )}

          {/* Reason textarea */}
          <div className="space-y-1.5">
            <Label>ເຫດຜົນການຍົກເລີກ (ທາງເລືອກ)</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="ລະບຸເຫດຜົນ..."
              rows={3}
              className="resize-none"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={cancelMutation.isPending}
          >
            ປິດ
          </Button>
          <Button
            variant="destructive"
            onClick={() => cancelMutation.mutate()}
            disabled={cancelMutation.isPending}
          >
            {cancelMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            ຍົກເລີກຄຳສັ່ງ
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
