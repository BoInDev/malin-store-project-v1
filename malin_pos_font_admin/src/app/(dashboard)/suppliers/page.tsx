"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Pencil, Trash2, Loader2, Phone, Mail, MapPin, Hash } from "lucide-react";
import { toast } from "sonner";
import { supplierApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDebounce } from "@/hooks/use-debounce";

const schema = z.object({
  supplier_name: z.string().min(1, "ກະລຸນາປ້ອນຊື່ຜູ້ສະໜອງ"),
  supplier_code: z.string().optional(),
  phone_number: z.string().optional(),
  email: z.string().email("ອີເມລບໍ່ຖືກຕ້ອງ").optional().or(z.literal("")),
  address: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function SuppliersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["suppliers", page, debouncedSearch],
    queryFn: () =>
      supplierApi.getAll({ page, limit: 10, search: debouncedSearch }).then((r) => r.data),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) =>
      editing ? supplierApi.update(editing.supplier_id, values) : supplierApi.create(values),
    onSuccess: () => {
      toast.success(editing ? "ແກ້ໄຂສຳເລັດ" : "ເພີ່ມສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["suppliers"] });
      setFormOpen(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກລົ້ມເຫລວ"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => supplierApi.remove(id),
    onSuccess: () => {
      toast.success("ລຶບສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["suppliers"] });
      setDeleting(null);
    },
  });

  const openForm = (item?: any) => {
    setEditing(item);
    reset({
      supplier_name: item?.supplier_name || "",
      supplier_code: item?.supplier_code || "",
      phone_number: item?.phone_number || "",
      email: item?.email || "",
      address: item?.address || "",
    });
    setFormOpen(true);
  };

  const columns: Column<any>[] = [
    { key: "supplier_id", header: "#", className: "w-16" },
    {
      key: "supplier_code",
      header: "ລະຫັດ",
      render: (r) => r.supplier_code || "-",
    },
    { key: "supplier_name", header: "ຊື່ຜູ້ສະໜອງ" },
    {
      key: "phone_number",
      header: "ເບີໂທ",
      render: (r) => r.phone_number || "-",
    },
    {
      key: "email",
      header: "ອີເມລ",
      render: (r) => r.email || "-",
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
        title="ຜູ້ສະໜອງ"
        description="ຈັດການຂໍ້ມູນຜູ້ສະໜອງສິນຄ້າ"
        action={{
          label: "ເພີ່ມຜູ້ສະໜອງ",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => openForm(),
        }}
      />

      <SearchBar value={search} onChange={setSearch} placeholder="ຄົ້ນຫາຊື່/ລະຫັດ/ເບີໂທ..." />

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

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "ແກ້ໄຂຜູ້ສະໜອງ" : "ເພີ່ມຜູ້ສະໜອງ"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
            <div className="space-y-2">
              <Label>ຊື່ຜູ້ສະໜອງ *</Label>
              <Input placeholder="ເຊັ່ນ: ບໍລິສັດ ABC ຈຳກັດ" {...register("supplier_name")} />
              {errors.supplier_name && (
                <p className="text-xs text-destructive">{errors.supplier_name.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>ລະຫັດ</Label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-9" placeholder="SUP-001" {...register("supplier_code")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>ເບີໂທ</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-9" placeholder="020-xxxxxxxx" {...register("phone_number")} />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>ອີເມລ</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-9" placeholder="contact@example.com" {...register("email")} />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>ທີ່ຢູ່</Label>
              <Textarea placeholder="ທີ່ຢູ່..." rows={3} {...register("address")} />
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
        title="ລຶບຜູ້ສະໜອງ"
        description={`ລຶບ "${deleting?.supplier_name}"?`}
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.supplier_id)}
      />
    </div>
  );
}