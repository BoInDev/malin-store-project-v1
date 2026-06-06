"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { categoryApi } from "@/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  item_product_category_name: z.string().min(1, "ກະລຸນາປ້ອນຊື່ປະເພດ").max(100),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: any;
}

export function CategoryFormDialog({ open, onOpenChange, initialData }: Props) {
  const qc = useQueryClient();
  const isEdit = !!initialData;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { item_product_category_name: "" },
  });

  useEffect(() => {
    if (open) {
      reset({
        item_product_category_name: initialData?.item_product_category_name || "",
      });
    }
  }, [open, initialData, reset]);

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      isEdit
        ? categoryApi.update(initialData.item_product_category_id, values)
        : categoryApi.create(values),
    onSuccess: () => {
      toast.success(isEdit ? "ແກ້ໄຂສຳເລັດ" : "ເພີ່ມສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["categories"] });
      onOpenChange(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກລົ້ມເຫລວ"),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "ແກ້ໄຂປະເພດສິນຄ້າ" : "ເພີ່ມປະເພດສິນຄ້າ"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "ແກ້ໄຂຂໍ້ມູນປະເພດສິນຄ້າ" : "ສ້າງປະເພດສິນຄ້າໃໝ່"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">ຊື່ປະເພດ *</Label>
            <Input
              id="name"
              placeholder="ເຊັ່ນ: ເຄື່ອງດື່ມ"
              {...register("item_product_category_name")}
            />
            {errors.item_product_category_name && (
              <p className="text-xs text-destructive">
                {errors.item_product_category_name.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ຍົກເລີກ
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? "ບັນທຶກ" : "ເພີ່ມ"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}