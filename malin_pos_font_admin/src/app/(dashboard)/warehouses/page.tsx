"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Pencil, Trash2, Loader2, Warehouse as WarehouseIcon } from "lucide-react";
import { toast } from "sonner";
import { warehouseApi, branchApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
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

const schema = z.object({
  warehouse_name: z.string().min(1, "ກະລຸນາປ້ອນຊື່ຄັງ"),
  warehouse_type_id: z.number({ required_error: "ກະລຸນາເລືອກປະເພດຄັງ" }),
  warehouse_level: z.enum(["main", "branch", "shop"]).default("shop"),
  parent_warehouse_id: z.number().nullable().optional(),
  branch_id: z.number().nullable().optional(),
  min_stock_level: z.number().min(0).optional(),
});

type FormValues = z.infer<typeof schema>;

const LEVEL_LABELS: Record<string, string> = {
  main: "ຄັງໃຫຍ່",
  branch: "ສາຂາ",
  shop: "ໜ້າຮ້ານ",
};

const LEVEL_VARIANTS: Record<string, "default" | "secondary" | "warning"> = {
  main: "default",
  branch: "warning",
  shop: "secondary",
};

export default function WarehousesPage() {
  const qc = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);

  const { data: types } = useQuery({
    queryKey: ["warehouse-types"],
    queryFn: () => warehouseApi.getAllTypes().then((r) => r.data.data),
  });

  const { data: branches } = useQuery({
    queryKey: ["branches-all"],
    queryFn: () => branchApi.getAll({ limit: 99 }).then((r) => r.data.data ?? []),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["warehouses"],
    queryFn: () => warehouseApi.getAll().then((r) => r.data),
  });

  const { register, handleSubmit, reset, control, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const watchLevel = watch("warehouse_level");

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) =>
      editing ? warehouseApi.update(editing.warehouse_id, values) : warehouseApi.create(values),
    onSuccess: () => {
      toast.success(editing ? "ແກ້ໄຂສຳເລັດ" : "ເພີ່ມສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["warehouses"] });
      setFormOpen(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກລົ້ມເຫລວ"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => warehouseApi.remove(id),
    onSuccess: () => {
      toast.success("ລຶບສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["warehouses"] });
      setDeleting(null);
    },
  });

  const openForm = (item?: any) => {
    setEditing(item);
    reset({
      warehouse_name: item?.warehouse_name || "",
      warehouse_type_id: item?.warehouse_type_id || undefined,
      warehouse_level: item?.warehouse_level || "shop",
      parent_warehouse_id: item?.parent_warehouse_id ?? null,
      branch_id: item?.branch_id ?? null,
      min_stock_level: item?.min_stock_level ?? 10,
    });
    setFormOpen(true);
  };

  const columns: Column<any>[] = [
    { key: "warehouse_id", header: "#", className: "w-16" },
    {
      key: "warehouse_name",
      header: "ຊື່ຄັງ",
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
            <WarehouseIcon className="h-4 w-4" />
          </div>
          <span className="font-medium">{r.warehouse_name}</span>
        </div>
      ),
    },
    {
      key: "warehouse_level",
      header: "ລະດັບ",
      render: (r) => (
        <Badge variant={LEVEL_VARIANTS[r.warehouse_level] || "secondary"}>
          {LEVEL_LABELS[r.warehouse_level] || r.warehouse_level || "-"}
        </Badge>
      ),
    },
    {
      key: "branch",
      header: "ສາຂາ",
      render: (r) => r.branch
        ? <span className="text-sm">{r.branch.branch_name}</span>
        : <span className="text-muted-foreground">—</span>,
    },
    {
      key: "parent",
      header: "ຄັງແມ່",
      render: (r) => {
        const parent = (data?.data || []).find(
          (w: any) => w.warehouse_id === r.parent_warehouse_id
        );
        return parent ? parent.warehouse_name : <span className="text-muted-foreground">—</span>;
      },
    },
    {
      key: "warehouseType",
      header: "ປະເພດ",
      render: (r) => <Badge variant="secondary">{r.warehouseType?.warehouse_type_name || "-"}</Badge>,
    },
    {
      key: "actions",
      header: "ຈັດການ",
      className: "w-32 text-right",
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" onClick={() => openForm(row)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-red-600"
            onClick={() => setDeleting(row)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="ຄັງສິນຄ້າ"
        description="ຈັດການຄັງສິນຄ້າຂອງຮ້ານ"
        action={{
          label: "ເພີ່ມຄັງ",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => openForm(),
        }}
      />

      <DataTable columns={columns} data={data?.data || []} loading={isLoading} />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "ແກ້ໄຂຄັງ" : "ເພີ່ມຄັງ"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
            <div className="space-y-2">
              <Label>ຊື່ຄັງ *</Label>
              <Input placeholder="ເຊັ່ນ: ຄັງຫຼັກ" {...register("warehouse_name")} />
              {errors.warehouse_name && (
                <p className="text-xs text-destructive">{errors.warehouse_name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>ປະເພດຄັງ *</Label>
              <Controller
                control={control}
                name="warehouse_type_id"
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : ""}
                    onValueChange={(v) => field.onChange(parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="ເລືອກ" />
                    </SelectTrigger>
                    <SelectContent>
                      {types?.map((t: any) => (
                        <SelectItem key={t.warehouse_type_id} value={String(t.warehouse_type_id)}>
                          {t.warehouse_type_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.warehouse_type_id && (
                <p className="text-xs text-destructive">{errors.warehouse_type_id.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>ລະດັບຄັງ *</Label>
              <Controller
                control={control}
                name="warehouse_level"
                render={({ field }) => (
                  <Select value={field.value || "shop"} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="ເລືອກລະດັບ" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="main">ຄັງໃຫຍ່ (Main)</SelectItem>
                      <SelectItem value="branch">ສາຂາ (Branch)</SelectItem>
                      <SelectItem value="shop">ໜ້າຮ້ານ (Shop)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {watchLevel !== "main" && (
              <div className="space-y-2">
                <Label>ຄັງແມ່ (Parent)</Label>
                <Controller
                  control={control}
                  name="parent_warehouse_id"
                  render={({ field }) => (
                    <Select
                      value={field.value ? String(field.value) : ""}
                      onValueChange={(v) => field.onChange(v ? parseInt(v) : null)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="ເລືອກຄັງແມ່" />
                      </SelectTrigger>
                      <SelectContent>
                        {(data?.data || [])
                          .filter(
                            (w: any) =>
                              w.warehouse_id !== editing?.warehouse_id &&
                              (w.warehouse_level === "main" || w.warehouse_level === "branch")
                          )
                          .map((w: any) => (
                            <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>
                              {w.warehouse_name} ({LEVEL_LABELS[w.warehouse_level] || w.warehouse_level})
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>ສາຂາ</Label>
              <Controller
                control={control}
                name="branch_id"
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : "none"}
                    onValueChange={(v) => field.onChange(v === "none" ? null : parseInt(v))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="ເລືອກສາຂາ (ຖ້າມີ)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">ບໍ່ລະບຸ</SelectItem>
                      {(branches || []).map((b: any) => (
                        <SelectItem key={b.branch_id} value={String(b.branch_id)}>
                          {b.branch_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label>ສະຕັອກຂັ້ນຕ່ຳ (ແຈ້ງເຕືອນ)</Label>
              <Input
                type="number"
                min={0}
                {...register("min_stock_level", { valueAsNumber: true })}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                ຍົກເລີກ
              </Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                ບັນທຶກ
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="ລຶບຄັງ"
        description={`ລຶບ "${deleting?.warehouse_name}"?`}
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.warehouse_id)}
      />
    </div>
  );
}