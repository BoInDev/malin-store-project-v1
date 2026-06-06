"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { branchApi } from "@/api";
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

const schema = z.object({
  branch_name: z.string().min(1, "ກະລຸນາປ້ອນຊື່ສາຂາ"),
  address: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function BranchesPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["branches", page, debouncedSearch],
    queryFn: () =>
      branchApi.getAll({ page, limit: 10, search: debouncedSearch }).then((r) => r.data),
  });

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) =>
      editing ? branchApi.update(editing.branch_id, values) : branchApi.create(values),
    onSuccess: () => {
      toast.success(editing ? "ແກ້ໄຂສຳເລັດ" : "ເພີ່ມສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["branches"] });
      setFormOpen(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກລົ້ມເຫລວ"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => branchApi.remove(id),
    onSuccess: () => {
      toast.success("ລຶບສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["branches"] });
      setDeleting(null);
    },
  });

  const openForm = (item?: any) => {
    setEditing(item);
    reset({
      branch_name: item?.branch_name || "",
      address: item?.address || "",
    });
    setFormOpen(true);
  };

  const columns: Column<any>[] = [
    { key: "branch_id", header: "#", className: "w-16" },
    { key: "branch_name", header: "ຊື່ສາຂາ" },
    {
      key: "address",
      header: "ທີ່ຕັ້ງ",
      render: (r) =>
        r.address || (r.village
          ? `${r.village.village_name}, ${r.village.district?.district_name || ""}, ${r.village.province?.province_name || ""}`
          : "—"),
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
        title="ສາຂາ"
        description="ຈັດການສາຂາຂອງຮ້ານ"
        action={{
          label: "ເພີ່ມສາຂາ",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => openForm(),
        }}
      />

      <SearchBar value={search} onChange={setSearch} placeholder="ຄົ້ນຫາສາຂາ..." />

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
            <DialogTitle>{editing ? "ແກ້ໄຂສາຂາ" : "ເພີ່ມສາຂາ"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
            <div className="space-y-2">
              <Label>ຊື່ສາຂາ *</Label>
              <Input placeholder="ເຊັ່ນ: ສາຂາໃຫຍ່" {...register("branch_name")} />
              {errors.branch_name && (
                <p className="text-xs text-destructive">{errors.branch_name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>ທີ່ຕັ້ງ</Label>
              <Input
                placeholder="ເຊັ່ນ: ບ້ານໂນນສະຫວ່າງ, ເມືອງໄຊທານີ, ແຂວງວຽງຈັນ"
                {...register("address")}
              />
              <p className="text-xs text-muted-foreground">ຮູບແບບ: ບ້ານ, ເມືອງ, ແຂວງ</p>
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
        title="ລຶບສາຂາ"
        description={`ລຶບ "${deleting?.branch_name}"?`}
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.branch_id)}
      />
    </div>
  );
}