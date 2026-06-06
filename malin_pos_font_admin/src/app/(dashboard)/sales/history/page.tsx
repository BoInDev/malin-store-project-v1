"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, Printer, XCircle, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { saleApi, pdfApi } from "@/api";
import { RefundDialog } from "@/components/refund/RefundDialog";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function SalesHistoryPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const debouncedSearch = useDebounce(search);
  const [viewing, setViewing] = useState<any>(null);
  const [cancelId, setCancelId] = useState<number | null>(null);
  const [refundSaleId, setRefundSaleId] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["sales", page, debouncedSearch, dateFrom, dateTo],
    queryFn: () =>
      saleApi
        .getAll({
          page,
          limit: 10,
          search: debouncedSearch,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
        })
        .then((r) => r.data),
  });

  const { data: detail } = useQuery({
    queryKey: ["sale", viewing?.sale_item_id],
    queryFn: () => saleApi.getById(viewing.sale_item_id).then((r) => r.data.data),
    enabled: !!viewing,
  });

  const cancelMut = useMutation({
    mutationFn: (id: number) => saleApi.cancel(id, { description: "ຍົກເລີກໂດຍ Admin" }),
    onSuccess: () => {
      toast.success("ຍົກເລີກໃບຂາຍສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["sales"] });
      setViewing(null);
      setCancelId(null);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ຍົກເລີກລົ້ມເຫລວ"),
  });

  const handlePrint = (id: number) => pdfApi.openPdf(pdfApi.saleReceipt(id));

  const columns: Column<any>[] = [
    { key: "sale_bill_number", header: "ໃບບິນ", render: (r) => <span className="font-medium">{r.sale_bill_number}</span> },
    {
      key: "customer",
      header: "ລູກຄ້າ",
      render: (r) =>
        r.customer ? `${r.customer.first_name} ${r.customer.last_name}` : "ທົ່ວໄປ",
    },
    {
      key: "grand_total_price",
      header: "ມູນຄ່າ",
      render: (r) => formatCurrency(r.grand_total_price),
    },
    {
      key: "paymentStatus",
      header: "ສະຖານະ",
      render: (r) => {
        const status = r.payment_status_id;
        const variant = status === 1 ? "success" : status === 3 ? "warning" : "destructive";
        return <Badge variant={variant}>{r.paymentStatus?.payment_status_name || "-"}</Badge>;
      },
    },
    {
      key: "add_date",
      header: "ວັນທີ",
      render: (r) => formatDate(r.add_date, "datetime"),
    },
    {
      key: "actions",
      header: "ຈັດການ",
      className: "w-32 text-right",
      render: (row) => {
        const isPosSale = String(row.sale_bill_number || "").startsWith("SALE-");
        const canRefund =
          isPosSale && row.payment_status_id === 1 && row.refund_status !== "full";
        return (
          <div className="flex gap-1 justify-end">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewing(row)}>
              <Eye className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8"
              onClick={() => handlePrint(row.sale_item_id)}>
              <Printer className="h-4 w-4" />
            </Button>
            {canRefund && (
              <Button variant="ghost" size="icon" className="h-8 w-8 text-amber-600"
                title="ຄືນເງິນ"
                onClick={() => setRefundSaleId(row.sale_item_id)}>
                <Undo2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="ປະຫວັດການຂາຍ" description="ກວດສອບລາຍການຂາຍທັງໝົດ" />

      <div className="flex flex-wrap items-end gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="ຄົ້ນຫາໃບບິນ..." />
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

      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>ລາຍລະອຽດ {detail?.sale_bill_number}</span>
              <div className="flex gap-2">
                {detail && (
                  <Button size="sm" variant="outline"
                    onClick={() => handlePrint(detail.sale_item_id)}>
                    <Printer className="h-3 w-3 mr-1" /> ພິມ
                  </Button>
                )}
                {detail && detail.status_bill_id !== 0 && detail.payment_status_id !== null && (
                  <Button size="sm" variant="destructive"
                    disabled={cancelMut.isPending}
                    onClick={() => {
                      if (confirm("ທ່ານຕ້ອງການຍົກເລີກໃບຂາຍນີ້ບໍ?"))
                        cancelMut.mutate(detail.sale_item_id);
                    }}>
                    <XCircle className="h-3 w-3 mr-1" /> ຍົກເລີກ
                  </Button>
                )}
              </div>
            </DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted p-4 text-sm">
                <div>
                  <p className="text-muted-foreground">ລູກຄ້າ</p>
                  <p className="font-medium">
                    {detail.customer
                      ? `${detail.customer.first_name} ${detail.customer.last_name}`
                      : "ທົ່ວໄປ"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">ວັນທີ</p>
                  <p className="font-medium">{formatDate(detail.add_date, "datetime")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">ພະນັກງານ</p>
                  <p className="font-medium">
                    {detail.employee
                      ? `${detail.employee.first_name} ${detail.employee.last_name}`
                      : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">ສະຖານະ</p>
                  <Badge>{detail.paymentStatus?.payment_status_name}</Badge>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b">
                    <tr>
                      <th className="px-2 py-2 text-left">ສິນຄ້າ</th>
                      <th className="px-2 py-2 text-right">ຈຳນວນ</th>
                      <th className="px-2 py-2 text-right">ລາຄາ</th>
                      <th className="px-2 py-2 text-right">ລວມ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.details?.map((d: any) => (
                      <tr key={d.sale_item_detail_id} className="border-b">
                        <td className="px-2 py-2">{d.product?.item_name}</td>
                        <td className="px-2 py-2 text-right">{d.quantity}</td>
                        <td className="px-2 py-2 text-right">{formatCurrency(d.unit_price)}</td>
                        <td className="px-2 py-2 text-right font-medium">
                          {formatCurrency(d.total_price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-2 rounded-lg border p-4 text-sm">
                <div className="flex justify-between">
                  <span>ລວມ:</span>
                  <span>{formatCurrency(detail.total_bill)}</span>
                </div>
                <div className="flex justify-between">
                  <span>ສ່ວນລຸດ:</span>
                  <span className="text-red-600">- {formatCurrency(detail.bill_discount_price)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-bold">
                  <span>ລວມສຸດທິ:</span>
                  <span className="text-primary">{formatCurrency(detail.grand_total_price)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>ເງິນຮັບ:</span>
                  <span>{formatCurrency(detail.cash_receive)}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <RefundDialog
        saleItemId={refundSaleId}
        open={!!refundSaleId}
        onOpenChange={(o) => !o && setRefundSaleId(null)}
        onSuccess={() => qc.invalidateQueries({ queryKey: ["sales"] })}
      />
    </div>
  );
}