"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Loader2, User, Upload, X, Star } from "lucide-react";
import { toast } from "sonner";
import { customerApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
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
import { useDebounce } from "@/hooks/use-debounce";
import { formatNumber, getImageUrl } from "@/lib/utils";

const schema = z.object({
  first_name: z.string().min(1, "ກະລຸນາປ້ອນຊື່"),
  last_name: z.string().min(1, "ກະລຸນາປ້ອນນາມສະກຸນ"),
  phone_number: z.string().min(1, "ກະລຸນາປ້ອນເບີໂທ"),
  password: z.string().optional(),
  points: z.number().min(0).default(0),
});

type FormValues = z.infer<typeof schema>;

export default function CustomersPage() {
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["customers", page, debouncedSearch],
    queryFn: () =>
      customerApi.getAll({ page, limit: 10, search: debouncedSearch }).then((r) => r.data),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) => {
      const fd = new FormData();
      Object.entries(values).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") fd.append(k, String(v));
      });
      if (imageFile) fd.append("image", imageFile);
      return editing ? customerApi.update(editing.customer_id, fd) : customerApi.create(fd);
    },
    onSuccess: () => {
      toast.success(editing ? "ແກ້ໄຂສຳເລັດ" : "ເພີ່ມສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["customers"] });
      setFormOpen(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກລົ້ມເຫລວ"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => customerApi.remove(id),
    onSuccess: () => {
      toast.success("ລຶບສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["customers"] });
      setDeleting(null);
    },
  });

  const openForm = (item?: any) => {
    setEditing(item);
    reset({
      first_name: item?.first_name || "",
      last_name: item?.last_name || "",
      phone_number: item?.phone_number || "",
      password: "",
      points: item?.points || 0,
    });
    setImageFile(null);
    setImagePreview(item?.image ? getImageUrl(item.image, "customers") : null);
    setFormOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setImageFile(f);
      const r = new FileReader();
      r.onloadend = () => setImagePreview(r.result as string);
      r.readAsDataURL(f);
    }
  };

  const columns: Column<any>[] = [
    {
      key: "image",
      header: "",
      className: "w-16",
      render: (r) => (
        <div className="relative h-10 w-10 overflow-hidden rounded-full bg-muted">
          {r.image ? (
            <Image src={getImageUrl(r.image, "customers")} alt="" fill className="object-cover" sizes="40px" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <User className="h-5 w-5 text-muted-foreground" />
            </div>
          )}
        </div>
      ),
    },
    {
      key: "name",
      header: "ຊື່ - ນາມສະກຸນ",
      render: (r) => `${r.first_name} ${r.last_name}`,
    },
    { key: "phone_number", header: "ເບີໂທ" },
    {
      key: "points",
      header: "ຄະແນນ",
      render: (r) => (
        <Badge variant="warning">
          <Star className="mr-1 h-3 w-3" />
          {formatNumber(r.points || 0)}
        </Badge>
      ),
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
        title="ລູກຄ້າ"
        description="ຈັດການຂໍ້ມູນລູກຄ້າ"
        action={{
          label: "ເພີ່ມລູກຄ້າ",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => openForm(),
        }}
      />

      <SearchBar value={search} onChange={setSearch} placeholder="ຄົ້ນຫາຊື່/ເບີໂທ..." />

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
            <DialogTitle>{editing ? "ແກ້ໄຂລູກຄ້າ" : "ເພີ່ມລູກຄ້າ"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 overflow-hidden rounded-full border bg-muted">
                {imagePreview ? (
                  <Image src={imagePreview} alt="" fill className="object-cover" sizes="80px" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <User className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-4 w-4" />
                  ເລືອກຮູບ
                </Button>
                {imagePreview && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                  >
                    <X className="h-4 w-4" />
                    ລຶບ
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>ຊື່ *</Label>
                <Input {...register("first_name")} />
                {errors.first_name && (
                  <p className="text-xs text-destructive">{errors.first_name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>ນາມສະກຸນ *</Label>
                <Input {...register("last_name")} />
                {errors.last_name && (
                  <p className="text-xs text-destructive">{errors.last_name.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>ເບີໂທ *</Label>
              <Input placeholder="020-xxxxxxxx" {...register("phone_number")} />
              {errors.phone_number && (
                <p className="text-xs text-destructive">{errors.phone_number.message}</p>
              )}
            </div>

            {!editing && (
              <div className="space-y-2">
                <Label>ລະຫັດຜ່ານ (ບໍ່ບັງຄັບ)</Label>
                <Input type="password" placeholder="••••••" {...register("password")} />
              </div>
            )}

            <div className="space-y-2">
              <Label>ຄະແນນ</Label>
              <Input type="number" {...register("points", { valueAsNumber: true })} />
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
        title="ລຶບລູກຄ້າ"
        description={`ລຶບ "${deleting?.first_name} ${deleting?.last_name}"?`}
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.customer_id)}
      />
    </div>
  );
}