"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Upload, X, Package } from "lucide-react";
import { toast } from "sonner";
import { productApi, categoryApi, packTypeApi, saleTypeApi } from "@/api";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getImageUrl } from "@/lib/utils";

const schema = z.object({
  item_name: z.string().min(1, "ກະລຸນາປ້ອນຊື່ສິນຄ້າ"),
  item_code: z.string().optional(),
  barcode: z.string().optional(),
  item_product_category_id: z.number().optional(),
  item_pack_type_id: z.number({ required_error: "ກະລຸນາເລືອກຫົວໜ່ວຍ" }),
  base_item_pack_type_id: z.number({ required_error: "ກະລຸນາເລືອກຫົວໜ່ວຍຖານ" }),
  item_value_per_pack: z.number().positive().default(1),
  item_sale_type_id: z.number({ required_error: "ກະລຸນາເລືອກປະເພດການຂາຍ" }),
  min_stock_alert: z.number().min(0).default(0),
  status_id: z.number().default(1),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: any;
}

export function ProductFormDialog({ open, onOpenChange, initialData }: Props) {
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const isEdit = !!initialData;

  const { data: categories } = useQuery({
    queryKey: ["categories", "all"],
    queryFn: () => categoryApi.getAll().then((r) => r.data.data),
  });

  const { data: packTypes } = useQuery({
    queryKey: ["pack-types", "all"],
    queryFn: () => packTypeApi.getAll().then((r) => r.data.data),
  });

  const { data: saleTypes } = useQuery({
    queryKey: ["sale-types", "all"],
    queryFn: () => saleTypeApi.getAll().then((r) => r.data.data),
  });

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { status_id: 1, item_value_per_pack: 1, min_stock_alert: 0 },
  });

  useEffect(() => {
    if (open) {
      reset({
        item_name: initialData?.item_name || "",
        item_code: initialData?.item_code || "",
        barcode: initialData?.barcode || "",
        item_product_category_id: initialData?.item_product_category_id || undefined,
        item_pack_type_id: initialData?.item_pack_type_id || undefined,
        base_item_pack_type_id: initialData?.base_item_pack_type_id || undefined,
        item_value_per_pack: parseFloat(initialData?.item_value_per_pack || 1),
        item_sale_type_id: initialData?.item_sale_type_id || undefined,
        min_stock_alert: parseFloat(initialData?.min_stock_alert ?? 0),
        status_id: initialData?.status_id || 1,
      });
      setImageFile(null);
      setImagePreview(initialData?.image ? getImageUrl(initialData.image, "products") : null);
    }
  }, [open, initialData, reset]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          formData.append(key, String(value));
        }
      });
      if (imageFile) formData.append("image", imageFile);

      return isEdit
        ? productApi.update(initialData.item_product_id, formData)
        : productApi.create(formData);
    },
    onSuccess: () => {
      toast.success(isEdit ? "ແກ້ໄຂສຳເລັດ" : "ເພີ່ມສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["products"] });
      onOpenChange(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກລົ້ມເຫລວ"),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "ແກ້ໄຂສິນຄ້າ" : "ເພີ່ມສິນຄ້າໃໝ່"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
          {/* Image upload */}
          <div className="space-y-2">
            <Label>ຮູບສິນຄ້າ</Label>
            <div className="flex items-center gap-4">
              <div className="relative h-24 w-24 overflow-hidden rounded-xl border bg-muted">
                {imagePreview ? (
                  <Image src={imagePreview} alt="preview" fill className="object-cover" sizes="96px" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Package className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4" />
                  ເລືອກຮູບ
                </Button>
                {imagePreview && (
                  <Button type="button" variant="ghost" size="sm" onClick={removeImage}>
                    <X className="h-4 w-4" />
                    ລຶບຮູບ
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label>ຊື່ສິນຄ້າ *</Label>
              <Input placeholder="ເຊັ່ນ: ນ້ຳດື່ມມາລິນ 1.5L" {...register("item_name")} />
              {errors.item_name && (
                <p className="text-xs text-destructive">{errors.item_name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>ລະຫັດສິນຄ້າ</Label>
              <Input placeholder="P-001" {...register("item_code")} />
            </div>

            <div className="space-y-2">
              <Label>Barcode</Label>
              <Input placeholder="8851234567890" {...register("barcode")} />
            </div>

            <div className="space-y-2">
              <Label>ປະເພດສິນຄ້າ</Label>
              <Controller
                control={control}
                name="item_product_category_id"
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : ""}
                    onValueChange={(v) => field.onChange(parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="ເລືອກປະເພດ" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((c: any) => (
                        <SelectItem key={c.item_product_category_id} value={String(c.item_product_category_id)}>
                          {c.item_product_category_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label>ປະເພດການຂາຍ *</Label>
              <Controller
                control={control}
                name="item_sale_type_id"
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : ""}
                    onValueChange={(v) => field.onChange(parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="ເລືອກ" />
                    </SelectTrigger>
                    <SelectContent>
                      {saleTypes?.map((s: any) => (
                        <SelectItem key={s.item_sale_type_id} value={String(s.item_sale_type_id)}>
                          {s.item_sale_type_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.item_sale_type_id && (
                <p className="text-xs text-destructive">{errors.item_sale_type_id.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>ຫົວໜ່ວຍຂາຍ *</Label>
              <Controller
                control={control}
                name="item_pack_type_id"
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : ""}
                    onValueChange={(v) => field.onChange(parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="ເຊັ່ນ: ຫີບ" />
                    </SelectTrigger>
                    <SelectContent>
                      {packTypes?.map((p: any) => (
                        <SelectItem key={p.item_pack_type_id} value={String(p.item_pack_type_id)}>
                          {p.item_pack_type_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.item_pack_type_id && (
                <p className="text-xs text-destructive">{errors.item_pack_type_id.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>ຫົວໜ່ວຍຖານ *</Label>
              <Controller
                control={control}
                name="base_item_pack_type_id"
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : ""}
                    onValueChange={(v) => field.onChange(parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="ເຊັ່ນ: ຂວດ" />
                    </SelectTrigger>
                    <SelectContent>
                      {packTypes?.map((p: any) => (
                        <SelectItem key={p.item_pack_type_id} value={String(p.item_pack_type_id)}>
                          {p.item_pack_type_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label>ຈຳນວນຕໍ່ຫົວໜ່ວຍ *</Label>
              <Input
                type="number"
                step="any"
                placeholder="12"
                {...register("item_value_per_pack", { valueAsNumber: true })}
              />
            </div>

            <div className="space-y-2">
              <Label>ຈຳນວນຂັ້ນຕ່ຳ (ແຈ້ງເຕືອນໃກ້ໝົດ)</Label>
              <Input
                type="number"
                min={0}
                step="any"
                placeholder="0 = ບໍ່ແຈ້ງເຕືອນ"
                onWheel={(e) => e.currentTarget.blur()}
                {...register("min_stock_alert", { valueAsNumber: true })}
              />
              <p className="text-xs text-muted-foreground">ຕັ້ງ 0 ຖ້າບໍ່ຕ້ອງການແຈ້ງເຕືອນ</p>
            </div>

            <div className="space-y-2">
              <Label>ສະຖານະ</Label>
              <Controller
                control={control}
                name="status_id"
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : "1"}
                    onValueChange={(v) => field.onChange(parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">ໃຊ້ງານ</SelectItem>
                      <SelectItem value="2">ປິດ</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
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