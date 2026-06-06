"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Loader2, User, Upload, X, Key } from "lucide-react";
import { toast } from "sonner";
import { employeeApi, roleApi, positionApi, departApi, warehouseApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { PageGuard } from "@/components/Permission/PageGuard";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import { getImageUrl } from "@/lib/utils";

const schema = z.object({
  first_name: z.string().min(1, "ກະລຸນາປ້ອນຊື່"),
  last_name: z.string().min(1, "ກະລຸນາປ້ອນນາມສະກຸນ"),
  phone_number: z.string().min(1, "ກະລຸນາປ້ອນເບີໂທ"),
  password: z.string().optional(),
  role_id: z.number({ required_error: "ກະລຸນາເລືອກບົດບາດ" }),
  depart_id: z.number().optional(),
  position_id: z.number().optional(),
  warehouse_id: z.number().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function EmployeesPage() {
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);
  const [resetPwId, setResetPwId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { data: roles } = useQuery({
    queryKey: ["roles", "all"],
    queryFn: () => roleApi.getAll().then((r) => r.data.data),
  });

  const { data: positions } = useQuery({
    queryKey: ["positions", "all"],
    queryFn: () => positionApi.getAll().then((r) => r.data.data),
  });

  const { data: departs } = useQuery({
    queryKey: ["departs", "all"],
    queryFn: () => departApi.getAll().then((r) => r.data.data),
  });

  const { data: warehouses } = useQuery({
    queryKey: ["warehouses", "shop"],
    queryFn: () => warehouseApi.getByLevel("shop").then((r) => r.data.data ?? []),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["employees", page, debouncedSearch],
    queryFn: () =>
      employeeApi.getAll({ page, limit: 10, search: debouncedSearch }).then((r) => r.data),
  });

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) => {
      const fd = new FormData();
      Object.entries(values).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") fd.append(k, String(v));
      });
      if (imageFile) fd.append("image", imageFile);
      return editing ? employeeApi.update(editing.employee_id, fd) : employeeApi.create(fd);
    },
    onSuccess: () => {
      toast.success(editing ? "ແກ້ໄຂສຳເລັດ" : "ເພີ່ມສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["employees"] });
      setFormOpen(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກລົ້ມເຫລວ"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => employeeApi.remove(id),
    onSuccess: () => {
      toast.success("ລຶບສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["employees"] });
      setDeleting(null);
    },
  });

  const resetPwMutation = useMutation({
    mutationFn: (data: { id: number; password: string }) =>
      employeeApi.resetPassword(data.id, { new_password: data.password }),
    onSuccess: () => {
      toast.success("ປ່ຽນລະຫັດຜ່ານສຳເລັດ");
      setResetPwId(null);
      setNewPassword("");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ປ່ຽນລະຫັດລົ້ມເຫລວ"),
  });

  const openForm = (item?: any) => {
    setEditing(item);
    reset({
      first_name: item?.first_name || "",
      last_name: item?.last_name || "",
      phone_number: item?.phone_number || "",
      password: "",
      role_id: item?.role_id || undefined,
      depart_id: item?.depart_id || undefined,
      position_id: item?.position_id || undefined,
      warehouse_id: item?.warehouse_id || undefined,
    });
    setImageFile(null);
    setImagePreview(item?.image ? getImageUrl(item.image, "employees") : null);
    setFormOpen(true);
  };

  const columns: Column<any>[] = [
    {
      key: "image",
      header: "",
      className: "w-16",
      render: (r) => (
        <div className="relative h-10 w-10 overflow-hidden rounded-full bg-muted">
          {r.image ? (
            <Image src={getImageUrl(r.image, "employees")} alt="" fill className="object-cover" sizes="40px" />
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
      key: "role",
      header: "ບົດບາດ",
      render: (r) => <Badge variant="info">{r.role?.role_name || "-"}</Badge>,
    },
    {
      key: "position",
      header: "ຕຳແໜ່ງ",
      render: (r) => r.position?.position_name || "-",
    },
    {
      key: "depart",
      header: "ພະແນກ",
      render: (r) => r.depart?.depart_name || "-",
    },
    {
      key: "warehouse",
      header: "ສາງ",
      render: (r) => r.warehouse?.warehouse_name
        ? <Badge variant="outline">{r.warehouse.warehouse_name}</Badge>
        : <span className="text-xs text-destructive">ຍັງບໍ່ assign</span>,
    },
    {
      key: "actions",
      header: "ຈັດການ",
      className: "w-40 text-right",
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            title="ປ່ຽນລະຫັດຜ່ານ"
            onClick={() => setResetPwId(row.employee_id)}
          >
            <Key className="h-4 w-4" />
          </Button>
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
    <PageGuard page="/users/employees">
    <div className="space-y-6">
      <PageHeader
        title="ພະນັກງານ"
        description="ຈັດການຂໍ້ມູນພະນັກງານ"
        action={{
          label: "ເພີ່ມພະນັກງານ",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => openForm(),
        }}
      />

      <SearchBar value={search} onChange={setSearch} placeholder="ຄົ້ນຫາ..." />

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

      {/* Form Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "ແກ້ໄຂພະນັກງານ" : "ເພີ່ມພະນັກງານ"}</DialogTitle>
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
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setImageFile(f);
                      const r = new FileReader();
                      r.onloadend = () => setImagePreview(r.result as string);
                      r.readAsDataURL(f);
                    }
                  }}
                  className="hidden"
                />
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
              <div className="space-y-2">
                <Label>ເບີໂທ *</Label>
                <Input placeholder="020-xxxxxxxx" {...register("phone_number")} />
                {errors.phone_number && (
                  <p className="text-xs text-destructive">{errors.phone_number.message}</p>
                )}
              </div>
              {!editing && (
                <div className="space-y-2">
                  <Label>ລະຫັດຜ່ານ *</Label>
                  <Input type="password" placeholder="••••••" {...register("password")} />
                </div>
              )}

              <div className="space-y-2">
                <Label>ບົດບາດ *</Label>
                <Controller
                  control={control}
                  name="role_id"
                  render={({ field }) => (
                    <Select
                      value={field.value ? String(field.value) : ""}
                      onValueChange={(v) => field.onChange(parseInt(v))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="ເລືອກ" />
                      </SelectTrigger>
                      <SelectContent>
                        {roles?.map((r: any) => (
                          <SelectItem key={r.role_id} value={String(r.role_id)}>
                            {r.role_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.role_id && (
                  <p className="text-xs text-destructive">{errors.role_id.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>ຕຳແໜ່ງ</Label>
                <Controller
                  control={control}
                  name="position_id"
                  render={({ field }) => (
                    <Select
                      value={field.value ? String(field.value) : ""}
                      onValueChange={(v) => field.onChange(parseInt(v))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="ເລືອກ" />
                      </SelectTrigger>
                      <SelectContent>
                        {positions?.map((p: any) => (
                          <SelectItem key={p.position_id} value={String(p.position_id)}>
                            {p.position_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2 col-span-2">
                <Label>ພະແນກ</Label>
                <Controller
                  control={control}
                  name="depart_id"
                  render={({ field }) => (
                    <Select
                      value={field.value ? String(field.value) : ""}
                      onValueChange={(v) => field.onChange(parseInt(v))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="ເລືອກ" />
                      </SelectTrigger>
                      <SelectContent>
                        {departs?.map((d: any) => (
                          <SelectItem key={d.depart_id} value={String(d.depart_id)}>
                            {d.depart_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2 col-span-2">
                <Label>ສາງ (POS)</Label>
                <Controller
                  control={control}
                  name="warehouse_id"
                  render={({ field }) => (
                    <Select
                      value={field.value ? String(field.value) : ""}
                      onValueChange={(v) => field.onChange(parseInt(v))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="ເລືອກສາງທີ່ສັງກັດ" />
                      </SelectTrigger>
                      <SelectContent>
                        {(warehouses as any[])?.map((w: any) => (
                          <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>
                            {w.warehouse_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <p className="text-xs text-muted-foreground">
                  ສາງນີ້ຈະຖືກໃຊ້ຕັດ stock ອັດຕະໂນມັດຕອນ POS ຂາຍ
                </p>
              </div>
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

      {/* Reset Password Dialog */}
      <Dialog open={!!resetPwId} onOpenChange={(o) => !o && setResetPwId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ປ່ຽນລະຫັດຜ່ານ</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>ລະຫັດຜ່ານໃໝ່ *</Label>
            <Input
              type="password"
              placeholder="ຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetPwId(null)}>
              ຍົກເລີກ
            </Button>
            <Button
              onClick={() => resetPwMutation.mutate({ id: resetPwId!, password: newPassword })}
              disabled={newPassword.length < 6 || resetPwMutation.isPending}
            >
              {resetPwMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              ບັນທຶກ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="ລຶບພະນັກງານ"
        description={`ລຶບ "${deleting?.first_name} ${deleting?.last_name}"?`}
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.employee_id)}
      />
    </div>
    </PageGuard>
  );
}