"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { packTypeApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const schema = z.object({
  item_pack_type_name: z.string().min(1, "ກະລຸນາປ້ອນຊື່ຫົວໜ່ວຍ"),
});

type FormValues = z.infer<typeof schema>;

export default function PackTypesPage() {
  const qc = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["pack-types"],
    queryFn: () => packTypeApi.getAll().then((r) => r.data),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) =>
      editing ? packTypeApi.update(editing.item_pack_type_id, values) : packTypeApi.create(values),
    onSuccess: () => {
      toast.success(editing ? "ແກ້ໄຂສຳເລັດ" : "ເພີ່ມສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["pack-types"] });
      setFormOpen(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກລົ້ມເຫລວ"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => packTypeApi.remove(id),
    onSuccess: () => {
      toast.success("ລຶບສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["pack-types"] });
      setDeleting(null);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລຶບລົ້ມເຫລວ"),
  });

  const openForm = (item?: any) => {
    setEditing(item);
    reset({ item_pack_type_name: item?.item_pack_type_name || "" });
    setFormOpen(true);
  };

  const columns: Column<any>[] = [
    { key: "item_pack_type_id", header: "#", className: "w-16" },
    { key: "item_pack_type_name", header: "ຊື່ຫົວໜ່ວຍ" },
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
        title="ຫົວໜ່ວຍ"
        description="ຈັດການຫົວໜ່ວຍຫີບຫໍ່ ເຊັ່ນ: ກ່ອງ, ລັງ, ຂວດ, ຫໍ່"
        action={{
          label: "ເພີ່ມຫົວໜ່ວຍ",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => openForm(),
        }}
      />

      <DataTable columns={columns} data={data?.data || []} loading={isLoading} />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "ແກ້ໄຂຫົວໜ່ວຍ" : "ເພີ່ມຫົວໜ່ວຍ"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
            <div className="space-y-2">
              <Label>ຊື່ຫົວໜ່ວຍ *</Label>
              <Input placeholder="ເຊັ່ນ: ຂວດ, ກ່ອງ, ລັງ" {...register("item_pack_type_name")} />
              {errors.item_pack_type_name && (
                <p className="text-xs text-destructive">{errors.item_pack_type_name.message}</p>
              )}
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
        title="ລຶບຫົວໜ່ວຍ"
        description={`ລຶບ "${deleting?.item_pack_type_name}"?`}
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.item_pack_type_id)}
      />
    </div>
  );
}