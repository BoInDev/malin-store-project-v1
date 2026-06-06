"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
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
import { useDebounce } from "@/hooks/use-debounce";

interface SimpleCrudPageProps {
  title: string;
  description?: string;
  queryKey: string;
  api: {
    getAll: (params: any) => Promise<any>;
    create: (data: any) => Promise<any>;
    update: (id: number, data: any) => Promise<any>;
    remove: (id: number) => Promise<any>;
  };
  idKey: string;
  nameKey: string;
  fieldLabel: string;
  fieldPlaceholder?: string;
}

export function SimpleCrudPage({
  title,
  description,
  queryKey,
  api,
  idKey,
  nameKey,
  fieldLabel,
  fieldPlaceholder = "...",
}: SimpleCrudPageProps) {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: [queryKey, page, debouncedSearch],
    queryFn: () =>
      api.getAll({ page, limit: 10, search: debouncedSearch }).then((r: any) => r.data),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<any>();

  const saveMutation = useMutation({
    mutationFn: (values: any) =>
      editing ? api.update(editing[idKey], values) : api.create(values),
    onSuccess: () => {
      toast.success(editing ? "ແກ້ໄຂສຳເລັດ" : "ເພີ່ມສຳເລັດ");
      qc.invalidateQueries({ queryKey: [queryKey] });
      setFormOpen(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກລົ້ມເຫລວ"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.remove(id),
    onSuccess: () => {
      toast.success("ລຶບສຳເລັດ");
      qc.invalidateQueries({ queryKey: [queryKey] });
      setDeleting(null);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລຶບລົ້ມເຫລວ"),
  });

  const openForm = (item?: any) => {
    setEditing(item);
    reset({ [nameKey]: item?.[nameKey] || "" });
    setFormOpen(true);
  };

  const columns: Column<any>[] = [
    { key: idKey, header: "#", className: "w-16" },
    { key: nameKey, header: fieldLabel },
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
        title={title}
        description={description}
        action={{
          label: `ເພີ່ມ${fieldLabel}`,
          icon: <Plus className="h-4 w-4" />,
          onClick: () => openForm(),
        }}
      />

      <SearchBar value={search} onChange={setSearch} placeholder={`ຄົ້ນຫາ${fieldLabel}...`} />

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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? `ແກ້ໄຂ${fieldLabel}` : `ເພີ່ມ${fieldLabel}`}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
            <div className="space-y-2">
              <Label>{fieldLabel} *</Label>
              <Input
                placeholder={fieldPlaceholder}
                {...register(nameKey, { required: `ກະລຸນາປ້ອນ${fieldLabel}` })}
              />
              {errors[nameKey] && (
                <p className="text-xs text-destructive">
                  {(errors[nameKey] as any)?.message}
                </p>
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
        title={`ລຶບ${fieldLabel}`}
        description={`ລຶບ "${deleting?.[nameKey]}"?`}
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting[idKey])}
      />
    </div>
  );
}