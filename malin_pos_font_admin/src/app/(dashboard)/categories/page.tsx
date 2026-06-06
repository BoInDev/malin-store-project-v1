"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { categoryApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/use-debounce";
import { CategoryFormDialog } from "./category-form-dialog";

export default function CategoriesPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["categories", page, debouncedSearch],
    queryFn: () =>
      categoryApi.getAll({ page, limit: 10, search: debouncedSearch }).then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => categoryApi.remove(id),
    onSuccess: () => {
      toast.success("ລຶບປະເພດສິນຄ້າສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["categories"] });
      setDeleting(null);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລຶບລົ້ມເຫລວ"),
  });

  const columns: Column<any>[] = [
    { key: "item_product_category_id", header: "#", className: "w-16" },
    { key: "item_product_category_name", header: "ຊື່ປະເພດ" },
    {
      key: "actions",
      header: "ຈັດການ",
      className: "w-32 text-right",
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setEditing(row);
              setFormOpen(true);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-red-600 hover:text-red-700"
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
        title="ປະເພດສິນຄ້າ"
        description="ຈັດການປະເພດສິນຄ້າທັງໝົດ"
        action={{
          label: "ເພີ່ມປະເພດ",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => {
            setEditing(null);
            setFormOpen(true);
          },
        }}
      />

      <div className="flex">
        <SearchBar value={search} onChange={setSearch} placeholder="ຄົ້ນຫາປະເພດ..." />
      </div>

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

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initialData={editing}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="ລຶບປະເພດສິນຄ້າ"
        description={`ທ່ານແນ່ໃຈວ່າຕ້ອງການລຶບ "${deleting?.item_product_category_name}"?`}
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.item_product_category_id)}
      />
    </div>
  );
}