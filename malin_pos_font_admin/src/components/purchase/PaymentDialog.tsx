"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { purchaseApi } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";

const PAYMENT_METHODS = [
  "ເງິນສົດ",
  "ໂອນທະນາຄານ",
  "ເຊັກ",
  "ບັດເຄດິດ",
  "PromptPay / QR",
  "ອື່ນໆ",
];

interface PaymentDialogProps {
  poId: number;
  balance: number;
  trigger?: React.ReactNode;
}

export function PaymentDialog({ poId, balance, trigger }: PaymentDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const [amount, setAmount] = useState(balance > 0 ? String(balance) : "");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [notes, setNotes] = useState("");

  const addPaymentMutation = useMutation({
    mutationFn: () => {
      const amt = parseFloat(amount);
      if (!amt || amt <= 0) throw new Error("ກາລຸນາລະບຸຈຳນວນເງິນ");
      return purchaseApi.addPayment(poId, {
        amount: amt,
        payment_date: paymentDate,
        payment_method: paymentMethod || null,
        reference_no: referenceNo || null,
        notes: notes || null,
      });
    },
    onSuccess: () => {
      toast.success("ບັນທຶກການຈ່າຍເງິນສຳເລັດ");
      queryClient.invalidateQueries({ queryKey: ["purchase", String(poId)] });
      setOpen(false);
      setAmount("");
      setReferenceNo("");
      setNotes("");
    },
    onError: (e: any) => toast.error(e?.message || e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm">
            <CreditCard className="h-4 w-4 mr-1" /> ຈ່າຍເງິນ
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            ບັນທຶກການຈ່າຍເງິນ
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {balance > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded p-3 text-sm">
              <span className="text-orange-700 font-medium">ຍັງຄ້າງ: </span>
              <span className="font-bold text-orange-800">{formatCurrency(balance)}</span>
            </div>
          )}

          <div>
            <Label>ຈຳນວນເງິນ *</Label>
            <Input
              type="number"
              min={0}
              step="any"
              className="mt-1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
            />
            <div className="flex gap-2 mt-1">
              {[balance, balance / 2].filter((v) => v > 0).map((preset, i) => (
                <button
                  key={i}
                  type="button"
                  className="text-xs text-blue-600 hover:underline"
                  onClick={() => setAmount(String(preset))}
                >
                  {i === 0 ? "ຈ່າຍຄົບ" : "ຄ້ຶງ"} ({formatCurrency(preset)})
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label>ວັນທີຈ່າຍ *</Label>
            <Input
              type="date"
              className="mt-1"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
            />
          </div>

          <div>
            <Label>ວິທີຈ່າຍ</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="ເລືອກວິທີ..." />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>ເລກອ້າງອີງ</Label>
            <Input
              className="mt-1"
              placeholder="ເລກໂອນ, ເລກເຊັກ..."
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
            />
          </div>

          <div>
            <Label>ໝາຍເຫດ</Label>
            <Textarea
              className="mt-1 h-16 resize-none"
              placeholder="ໝາຍເຫດ..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              ຍົກເລີກ
            </Button>
            <Button
              onClick={() => addPaymentMutation.mutate()}
              disabled={addPaymentMutation.isPending}
            >
              {addPaymentMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              )}
              ບັນທຶກ
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
