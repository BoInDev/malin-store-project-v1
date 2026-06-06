"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "@/api/auth.api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { membershipApi } from "@/api";

interface QuickRegisterModalProps {
  open: boolean;
  initialValue: string;
  onClose: () => void;
  onSuccess: (customer: any) => void;
}

export function QuickRegisterModal({ open, initialValue, onClose, onSuccess }: QuickRegisterModalProps) {
  const qc = useQueryClient();
  const isPhone = /^\d/.test(initialValue);

  const [phone, setPhone] = useState(isPhone ? initialValue : "");
  const [firstName, setFirstName] = useState(!isPhone ? initialValue : "");
  const [lastName, setLastName] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      authApi.registerCustomer({
        first_name: firstName.trim(),
        last_name: lastName.trim() || "-",
        phone_number: phone.trim(),
        password: phone.trim(), // default password = phone
        confirm_password: phone.trim(),
      }),
    onSuccess: async (res) => {
      toast.success("ລົງທະບຽນສຳເລັດ");
      // ດຶງ customer ທີ່ register ໃໝ່ (ພ້ອມ tier)
      const results = await membershipApi.search(phone).then((r) => r.data.data as any[]);
      const newCustomer = results[0] || res.data.data;
      qc.invalidateQueries({ queryKey: ["customer-search"] });
      onSuccess(newCustomer);
      onClose();
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົງທະບຽນລົ້ມເຫລວ"),
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>ລົງທະບຽນລູກຄ້າໄວ</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>ຊື່ <span className="text-destructive">*</span></Label>
            <Input
              placeholder="ຊື່..."
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoFocus
            />
          </div>
          <div className="space-y-1">
            <Label>ນາມສະກຸນ</Label>
            <Input
              placeholder="ນາມສະກຸນ..."
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label>ເບີໂທ <span className="text-destructive">*</span></Label>
            <Input
              placeholder="020-XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            * ລະຫັດຜ່ານ default = ເບີໂທ (ລູກຄ້າສາມາດປ່ຽນພາຍຫຼັງ)
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>ຍົກເລີກ</Button>
          <Button
            onClick={() => mutation.mutate()}
            disabled={!firstName.trim() || !phone.trim() || mutation.isPending}
          >
            {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
            ລົງທະບຽນ
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
