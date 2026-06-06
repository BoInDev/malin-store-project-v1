"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Truck, DollarSign } from "lucide-react";
import { purchaseApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

const STATUS_MAP: Record<string, { label: string; variant: any }> = {
  draft:    { label: "ຮ່າງ",       variant: "secondary" },
  approved: { label: "ອະນຸມັດ",    variant: "default" },
  ordered:  { label: "ສັ່ງແລ້ວ",   variant: "outline" },
  received: { label: "ຮັບແລ້ວ",   variant: "success" },
  cancelled:{ label: "ຍົກເລີກ",   variant: "destructive" },
};

export default function PurchaseReportPage() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo,   setDateTo]   = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["purchase-report", dateFrom, dateTo],
    queryFn: () =>
      purchaseApi
        .getAll({
          limit: 100,
          date_from: dateFrom || undefined,
          date_to:   dateTo   || undefined,
        })
        .then((r) => {
          const payload = r.data.data;
          return Array.isArray(payload) ? payload : payload?.data || [];
        }),
  });

  const rows: any[] = data || [];
  const total     = rows.length;
  const totalCost = rows.reduce(
    (sum, p) => sum + parseFloat(p.grand_total || p.purchase_total_price || 0),
    0
  );

  const columns: Column<any>[] = [
    {
      key: "po_number",
      header: "ໃບສັ່ງຊື້",
      render: (r) => (
        <span className="font-medium text-primary">{r.po_number || r.purchase_bill || "—"}</span>
      ),
    },
    {
      key: "supplier",
      header: "ຜູ້ສະໜອງ",
      render: (r) => r.supplier?.supplier_name ?? <span className="text-muted-foreground">—</span>,
    },
    {
      key: "status",
      header: "ສະຖານະ",
      render: (r) => {
        const s = STATUS_MAP[r.status] ?? { label: r.status, variant: "outline" };
        return <Badge variant={s.variant}>{s.label}</Badge>;
      },
    },
    {
      key: "grand_total",
      header: "ມູນຄ່າ",
      render: (r) => (
        <span className="font-semibold">
          {formatCurrency(r.grand_total || r.purchase_total_price || 0)}
        </span>
      ),
    },
    {
      key: "order_date",
      header: "ວັນທີ",
      render: (r) => formatDate(r.order_date || r.purchase_date, "short"),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="ລາຍງານການນຳເຂົ້າ" description="ສະຫຼຸບການສັ່ງຊື້ສິນຄ້າ" />

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="p-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <Truck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ໃບສັ່ງຊື້ທັງໝົດ</p>
              <p className="text-2xl font-bold">{total}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ມູນຄ່ານຳເຂົ້າທັງໝົດ</p>
              <p className="mt-1 text-2xl font-bold text-green-700">{formatCurrency(totalCost)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Date filters */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label>ຈາກວັນທີ</Label>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>ຫາວັນທີ</Label>
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>
      </div>

      <DataTable columns={columns} data={rows} loading={isLoading} />
    </div>
  );
}
