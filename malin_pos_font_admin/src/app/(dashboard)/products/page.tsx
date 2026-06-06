"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Package, History } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import Image from "next/image";
import { productApi, categoryApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency, getImageUrl } from "@/lib/utils";
import { ProductFormDialog } from "./product-form-dialog";

export default function ProductsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);

  const { data: categories } = useQuery({
    queryKey: ["categories", "all"],
    queryFn: () => categoryApi.getAll().then((r) => r.data.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["products", page, debouncedSearch, filterCategory, filterStatus],
    queryFn: () =>
      productApi
        .getAll({
          page,
          limit: 10,
          search: debouncedSearch,
          category_id: filterCategory !== "all" ? filterCategory : undefined,
          status_id: filterStatus !== "all" ? filterStatus : undefined,
        })
        .then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => productApi.remove(id),
    onSuccess: () => {
      toast.success("ລຶບສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["products"] });
      setDeleting(null);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລຶບລົ້ມເຫລວ"),
  });

  const columns: Column<any>[] = [
    {
      key: "image",
      header: "ຮູບ",
      className: "w-20",
      render: (r) => (
        <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-muted">
          {r.image ? (
            <Image
              src={getImageUrl(r.image, "products")}
              alt={r.item_name}
              fill
              className="object-cover"
              sizes="48px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Package className="h-5 w-5 text-muted-foreground" />
            </div>
          )}
        </div>
      ),
    },
    { key: "item_code", header: "ລະຫັດ", render: (r) => r.item_code || "-" },
    { key: "item_name", header: "ຊື່ສິນຄ້າ" },
    { key: "barcode", header: "Barcode", render: (r) => r.barcode || "-" },
    {
      key: "category",
      header: "ປະເພດ",
      render: (r) => r.category?.item_product_category_name || "-",
    },
    {
      key: "packType",
      header: "ຫົວໜ່ວຍ",
      render: (r) => r.packType?.item_pack_type_name || "-",
    },
    {
      key: "status",
      header: "ສະຖານະ",
      render: (r) => (
        <Badge variant={r.status_id === 1 ? "success" : "secondary"}>
          {r.status?.active_status_name || (r.status_id === 1 ? "ໃຊ້ງານ" : "ປິດ")}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "ຈັດການ",
      className: "w-40 text-right",
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Link href={`/products/${row.item_product_id}/history`}>
            <Button variant="ghost" size="icon" title="ປະຫວັດ">
              <History className="h-4 w-4 text-blue-500" />
            </Button>
          </Link>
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
        title="ສິນຄ້າ"
        description="ຈັດການລາຍການສິນຄ້າທັງໝົດ"
        action={{
          label: "ເພີ່ມສິນຄ້າ",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => {
            setEditing(null);
            setFormOpen(true);
          },
        }}
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="ຄົ້ນຫາຊື່/ລະຫັດ/Barcode..." />
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="ປະເພດສິນຄ້າ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ທຸກປະເພດ</SelectItem>
            {categories?.map((c: any) => (
              <SelectItem key={c.item_product_category_id} value={String(c.item_product_category_id)}>
                {c.item_product_category_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="ສະຖານະ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ທັງໝົດ</SelectItem>
            <SelectItem value="1">ໃຊ້ງານ</SelectItem>
            <SelectItem value="2">ປິດ</SelectItem>
          </SelectContent>
        </Select>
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

      <ProductFormDialog open={formOpen} onOpenChange={setFormOpen} initialData={editing} />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="ລຶບສິນຄ້າ"
        description={`ລຶບ "${deleting?.item_name}"?`}
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.item_product_id)}
      />
    </div>
  );
}