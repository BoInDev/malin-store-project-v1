"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Undo2, Eye, Banknote, ReceiptText } from "lucide-react";
import { refundApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { PageGuard } from "@/components/Permission/PageGuard";
import { DataTable, Column } from "@/components/common/data-table";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Refund, RefundStats } from "@/types/refund";
import { REFUND_REASON_LABELS, REFUND_METHOD_LABELS } from "@/types/refund";

export default function RefundsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const debouncedSearch = useDebounce(search);
  const [viewing, setViewing] = useState<Refund | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["refunds", page, debouncedSearch, dateFrom, dateTo],
    queryFn: () =>
      refundApi
        .getAll({
          page,
          limit: 10,
          search: debouncedSearch || undefined,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
        })
        .then((r) => r.data),
  });

  const { data: stats } = useQuery<RefundStats>({
    queryKey: ["refund-stats", dateFrom, dateTo],
    queryFn: () =>
      refundApi
        .getStats({ date_from: dateFrom || undefined, date_to: dateTo || undefined })
        .then((r) => r.data.data),
  });

  const { data: detail } = useQuery<Refund>({
    queryKey: ["refund", viewing?.refund_id],
    queryFn: () => refundApi.getById(viewing!.refund_id).then((r) => r.data.data),
    enabled: !!viewing,
  });

  const columns: Column<Refund>[] = [
    {
      key: "refund_number",
      header: "ເລກຄືນເງິນ",
      render: (r) => <span className="font-medium">{r.refund_number}</span>,
    },
    { key: "sale_bill_number", header: "ໃບບິນຂາຍ" },
    {
      key: "reason",
      header: "ສາເຫດ",
      render: (r) => <Badge variant="secondary">{REFUND_REASON_LABELS[r.reason]}</Badge>,
    },
    {
      key: "refund_type",
      header: "ປະເພດ",
      render: (r) => (
        <Badge variant={r.refund_type === "full" ? "destructive" : "warning"}>
          {r.refund_type === "full" ? "ເຕັມ" : "ບາງສ່ວນ"}
        </Badge>
      ),
    },
    {
      key: "total_refund",
      header: "ຍອດຄືນ",
      render: (r) => (
        <span className="font-medium text-red-600">{formatCurrency(r.total_refund)}</span>
      ),
    },
    {
      key: "refund_method",
      header: "ວິທີ",
      render: (r) => REFUND_METHOD_LABELS[r.refund_method] || r.refund_method,
    },
    {
      key: "created_at",
      header: "ວັນທີ",
      render: (r) => formatDate(r.created_at, "datetime"),
    },
    {
      key: "actions",
      header: "",
      className: "w-12 text-right",
      render: (r) => (
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewing(r)}>
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <PageGuard page="/refunds">
    <div className="space-y-6">
      <PageHeader
        title="ການຄືນເງິນ"
        description="ປະຫວັດ ແລະ ສະຖິຕິການຄືນເງິນທັງໝົດ"
      />

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Undo2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">ຈຳນວນຄັ້ງ</p>
            <p className="text-2xl font-bold">{stats?.total_refunds ?? 0}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-600">
            <Banknote className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">ຍອດຄືນລວມ</p>
            <p className="text-2xl font-bold">{formatCurrency(stats?.total_amount ?? 0)}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
            <ReceiptText className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">ແຍກຕາມສາເຫດ</p>
            <p className="truncate text-sm font-medium">
              {stats?.by_reason?.length
                ? stats.by_reason
                    .map((b) => `${REFUND_REASON_LABELS[b.reason]} (${b.count})`)
                    .join(", ")
                : "—"}
            </p>
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="ຄົ້ນຫາເລກຄືນເງິນ / ໃບບິນ..." />
        <div className="space-y-1">
          <Label>ຈາກວັນທີ</Label>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>ຫາວັນທີ</Label>
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>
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

      {/* Detail dialog */}
      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>ລາຍລະອຽດ {detail?.refund_number}</DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted p-4 text-sm">
                <div>
                  <p className="text-muted-foreground">ໃບບິນຂາຍ</p>
                  <p className="font-medium">{detail.sale_bill_number}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">ສາເຫດ</p>
                  <p className="font-medium">{REFUND_REASON_LABELS[detail.reason]}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">ວິທີຄືນເງິນ</p>
                  <p className="font-medium">{REFUND_METHOD_LABELS[detail.refund_method]}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">ພະນັກງານ</p>
                  <p className="font-medium">
                    {detail.creator
                      ? `${detail.creator.first_name} ${detail.creator.last_name}`
                      : "-"}
                  </p>
                </div>
                {detail.reason_note && (
                  <div className="col-span-2">
                    <p className="text-muted-foreground">ໝາຍເຫດ</p>
                    <p className="font-medium">{detail.reason_note}</p>
                  </div>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b">
                    <tr>
                      <th className="px-2 py-2 text-left">ສິນຄ້າ</th>
                      <th className="px-2 py-2 text-right">ຈຳນວນ</th>
                      <th className="px-2 py-2 text-right">ລາຄາ</th>
                      <th className="px-2 py-2 text-right">ຍອດຄືນ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.details?.map((d) => (
                      <tr key={d.refund_detail_id} className="border-b">
                        <td className="px-2 py-2">{d.product?.item_name}</td>
                        <td className="px-2 py-2 text-right">{d.quantity_refunded}</td>
                        <td className="px-2 py-2 text-right">{formatCurrency(d.unit_price)}</td>
                        <td className="px-2 py-2 text-right font-medium">
                          {formatCurrency(d.refund_amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between rounded-lg border p-4 text-base font-bold">
                <span>ຍອດຄືນລວມ</span>
                <span className="text-red-600">{formatCurrency(detail.total_refund)}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
    </PageGuard>
  );
}
