"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { Download } from "lucide-react";
import { saleApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { Pagination } from "@/components/common/pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency, formatDate } from "@/lib/utils";

const TABLE_LIMIT = 20;

function exportCSV(rows: any[], dateFrom: string, dateTo: string) {
  const headers = ["ໃບບິນ", "ລູກຄ້າ", "ມູນຄ່າ (ກີບ)", "ວັນທີ"];
  const body = rows.map((s: any) => [
    s.sale_bill_number,
    s.customer ? `${s.customer.first_name} ${s.customer.last_name}` : "ທົ່ວໄປ",
    s.grand_total_price,
    formatDate(s.add_date, "datetime"),
  ]);
  const csv = [headers, ...body].map((r) => r.map((v: any) => `"${v}"`).join(",")).join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sales_${dateFrom || "all"}_to_${dateTo || "all"}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportSalesPage() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [tablePage, setTablePage] = useState(1);

  const { data: today } = useQuery({
    queryKey: ["sales-summary"],
    queryFn: () => saleApi.getSummaryToday().then((r) => r.data.data),
  });

  // Chart query — all records in range for chart grouping
  const { data: chartRaw } = useQuery({
    queryKey: ["sales-chart-report", dateFrom, dateTo],
    queryFn: () =>
      saleApi
        .getAll({ limit: 500, date_from: dateFrom || undefined, date_to: dateTo || undefined })
        .then((r) => r.data.data),
  });

  // Profit summary query
  const { data: profitData } = useQuery({
    queryKey: ["sales-profit-summary", dateFrom, dateTo],
    queryFn: () =>
      saleApi
        .getProfitSummary({ date_from: dateFrom || undefined, date_to: dateTo || undefined })
        .then((r) => r.data.data),
  });

  // Table query — paginated
  const { data: tableRaw, isLoading: tableLoading } = useQuery({
    queryKey: ["sales-table-report", dateFrom, dateTo, tablePage],
    queryFn: () =>
      saleApi
        .getAll({
          limit: TABLE_LIMIT,
          page: tablePage,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
        })
        .then((r) => r.data),
  });

  const tableData: any[] = tableRaw?.data || [];
  const pagination = tableRaw?.pagination;

  // Group by day, sorted ascending for chart
  const chartData = [...(chartRaw || [])]
    .sort((a: any, b: any) => new Date(a.add_date).getTime() - new Date(b.add_date).getTime())
    .reduce((acc: any[], sale: any) => {
      const date = formatDate(sale.add_date);
      const found = acc.find((d) => d.date === date);
      if (found) {
        found.total += parseFloat(sale.grand_total_price);
        found.count += 1;
      } else {
        acc.push({ date, total: parseFloat(sale.grand_total_price), count: 1 });
      }
      return acc;
    }, []);

  const totalRevenue = (chartRaw || []).reduce(
    (sum: number, s: any) => sum + parseFloat(s.grand_total_price),
    0
  );

  const handleDateChange = (field: "from" | "to", value: string) => {
    setTablePage(1);
    if (field === "from") setDateFrom(value);
    else setDateTo(value);
  };

  const handleExport = () => {
    if (!chartRaw?.length) return;
    exportCSV(chartRaw, dateFrom, dateTo);
  };

  const profit = profitData?.total_profit ?? 0;
  const cost   = profitData?.total_cost   ?? 0;
  const margin = profitData?.profit_margin ?? 0;

  const columns: Column<any>[] = [
    { key: "sale_bill_number", header: "ໃບບິນ" },
    {
      key: "customer",
      header: "ລູກຄ້າ",
      render: (r) => (r.customer ? `${r.customer.first_name} ${r.customer.last_name}` : "ທົ່ວໄປ"),
    },
    {
      key: "grand_total_price",
      header: "ມູນຄ່າ",
      render: (r) => formatCurrency(r.grand_total_price),
    },
    { key: "add_date", header: "ວັນທີ", render: (r) => formatDate(r.add_date, "datetime") },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="ລາຍງານຍອດຂາຍ" description="ສະຫຼຸບຍອດຂາຍ ແລະ ກຣາບສະຖິຕິ" />

      {/* ── Summary today ── */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">ຍອດຂາຍວັນນີ້</p>
            <p className="mt-2 text-2xl font-bold">{formatCurrency(today?.total_revenue || 0)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">ບິລວັນນີ້</p>
            <p className="mt-2 text-2xl font-bold">{today?.total_bills || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">ຍອດລວມ (ຊ່ວງເລືອກ)</p>
            <p className="mt-2 text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
          </CardContent>
        </Card>
      </div>

      {/* ── Profit summary (range) ── */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">ຕົ້ນທຶນລວມ (ຊ່ວງເລືອກ)</p>
            <p className="mt-2 text-2xl font-bold text-orange-600">{formatCurrency(cost)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">ກຳໄລລວມ (ຊ່ວງເລືອກ)</p>
            <p className={`mt-2 text-2xl font-bold ${profit >= 0 ? "text-green-600" : "text-red-600"}`}>
              {profit < 0 ? "−" : ""}{formatCurrency(Math.abs(profit))}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Margin (%)</p>
            <p className={`mt-2 text-2xl font-bold ${margin >= 0 ? "text-green-600" : "text-red-600"}`}>
              {margin.toFixed(1)}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Filters + Export ── */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label>ຈາກວັນທີ</Label>
          <Input type="date" value={dateFrom} onChange={(e) => handleDateChange("from", e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>ຫາວັນທີ</Label>
          <Input type="date" value={dateTo} onChange={(e) => handleDateChange("to", e.target.value)} />
        </div>
        <Button variant="outline" onClick={handleExport} disabled={!chartRaw?.length}>
          <Download className="h-4 w-4 mr-1.5" />
          Export CSV
        </Button>
      </div>

      {/* ── Chart ── */}
      <Card>
        <CardHeader>
          <CardTitle>ກຣາບຍອດຂາຍ</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="cR" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" className="text-xs" />
              <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} className="text-xs" />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Area type="monotone" dataKey="total" stroke="#3b82f6" fill="url(#cR)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* ── Table ── */}
      <Card>
        <CardHeader>
          <CardTitle>ລາຍການຂາຍ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <DataTable columns={columns} data={tableData} loading={tableLoading} />
          {pagination && (
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              totalItems={pagination.totalItems}
              limit={TABLE_LIMIT}
              onPageChange={setTablePage}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
