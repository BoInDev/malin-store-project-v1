"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { PageGuard } from "@/components/Permission/PageGuard";
import { Can } from "@/components/Permission/Can";
import {
  Plus, Eye, TrendingUp, Filter, RotateCcw, ChevronDown, AlertTriangle,
} from "lucide-react";
import { purchaseApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PurchaseStatusBadge, PaymentStatusBadge } from "@/components/purchase/StatusBadge";
import { PurchaseStatsCards } from "@/components/purchase/PurchaseStatsCards";
import type { Purchase, PurchaseStatus } from "@/types/purchase";

const STATUS_TABS: { value: PurchaseStatus | ""; label: string }[] = [
  { value: "", label: "ທັງໝົດ" },
  { value: "draft", label: "ຮ່າງ" },
  { value: "pending", label: "ລໍຖ້າ" },
  { value: "approved", label: "ອະນຸມັດ" },
  { value: "ordered", label: "ສັ່ງແລ້ວ" },
  { value: "partial", label: "ຮັບບາງສ່ວນ" },
  { value: "received", label: "ຮັບຄົບ" },
  { value: "closed", label: "ປິດ" },
  { value: "cancelled", label: "ຍົກເລີກ" },
];

export default function PurchasesPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PurchaseStatus | "">("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showStats, setShowStats] = useState(false);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useQuery({
    queryKey: ["purchases", page, debouncedSearch, status, dateFrom, dateTo],
    queryFn: () =>
      purchaseApi
        .getAll({
          page,
          limit: 15,
          search: debouncedSearch || undefined,
          status: status || undefined,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
        })
        .then((r) => r.data),
  });

  const { data: statsData } = useQuery({
    queryKey: ["purchase-stats", dateFrom, dateTo],
    queryFn: () =>
      purchaseApi
        .getStats({ date_from: dateFrom || undefined, date_to: dateTo || undefined })
        .then((r) => r.data?.data),
    enabled: showStats,
  });

  const handleReset = () => {
    setSearch("");
    setStatus("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const columns: Column<Purchase>[] = [
    {
      key: "po_number",
      header: "ເລກ PO",
      render: (r) => (
        <span className="font-mono font-medium text-blue-700">
          {r.po_number || r.purchase_bill}
        </span>
      ),
    },
    {
      key: "supplier",
      header: "ຜູ້ສະໜອງ",
      render: (r) => (
        <span className="text-sm">{r.supplier?.supplier_name ?? <span className="text-gray-400">—</span>}</span>
      ),
    },
    {
      key: "grand_total",
      header: "ມູນຄ່າລວມ",
      render: (r) => (
        <span className="font-medium">{formatCurrency(r.grand_total ?? r.purchase_total_price ?? 0)}</span>
      ),
    },
    {
      key: "status",
      header: "ສະຖານະ",
      render: (r) => <PurchaseStatusBadge status={r.status} />,
    },
    {
      key: "payment_status",
      header: "ການຈ່າຍ",
      render: (r) => r.payment_status ? <PaymentStatusBadge status={r.payment_status} /> : <span className="text-gray-400">—</span>,
    },
    {
      key: "order_date",
      header: "ວັນທີສັ່ງ",
      render: (r) => formatDate(r.order_date ?? r.purchase_date ?? r.created_at),
    },
    {
      key: "expected_date",
      header: "ວັນທີຄາດ",
      render: (r) =>
        r.expected_date ? formatDate(r.expected_date) : <span className="text-gray-400">—</span>,
    },
    {
      key: "actions",
      header: "",
      render: (r) => (
        <Can page="/purchases" action="view">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/purchases/${r.purchase_id}`)}
          >
            <Eye className="w-4 h-4" />
          </Button>
        </Can>
      ),
    },
  ];

  return (
    <PageGuard page="/purchases" action="view">
      <div className="space-y-4">
        <PageHeader
          title="ໃບສັ່ງຊື້"
          description="ຈັດການໃບສັ່ງຊື້ສິນຄ້າ"
          action={
            <Can page="/purchases" action="create">
              <div
                onClick={() => router.push("/purchases/new")}
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                ສ້າງໃບສັ່ງຊື້
              </div>
            </Can>
          }
        />

      {/* Stats toggle + low stock link */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowStats((v) => !v)}
          className="gap-1"
        >
          <TrendingUp className="w-4 h-4" />
          ສະຖິຕິ
          <ChevronDown className={`w-3 h-3 transition-transform ${showStats ? "rotate-180" : ""}`} />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/purchases/low-stock")}
          className="gap-1 border-orange-300 text-orange-700 hover:bg-orange-50"
        >
          <AlertTriangle className="w-4 h-4" />
          ສິນຄ້າໃກ້ໝົດ
        </Button>
      </div>

      {showStats && statsData && (
        <PurchaseStatsCards stats={statsData} />
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3">
        {/* Status tabs */}
        <div className="flex flex-wrap gap-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => { setStatus(tab.value); setPage(1); }}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all
                ${status === tab.value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search + date filters */}
        <div className="flex flex-wrap gap-2 items-center">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            placeholder="ຄົ້ນຫາ PO, ຜູ້ສະໜອງ..."
            className="flex-1 min-w-[200px]"
          />
          <div className="flex items-center gap-1">
            <Filter className="w-4 h-4 text-gray-400" />
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
              className="w-36 h-9 text-sm"
              placeholder="ຈາກວັນທີ"
            />
            <span className="text-gray-400">-</span>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
              className="w-36 h-9 text-sm"
            />
          </div>
          {(search || status || dateFrom || dateTo) && (
            <Button variant="ghost" size="sm" onClick={handleReset} className="gap-1">
              <RotateCcw className="w-3 h-3" />
              ລ້າງ
            </Button>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        loading={isLoading}
        onRowClick={(r) => router.push(`/purchases/${r.purchase_id}`)}
      />

      {data?.pagination && (
        <Pagination
          currentPage={data.pagination.currentPage}
          totalPages={data.pagination.totalPages}
          totalItems={data.pagination.totalItems}
          limit={data.pagination.limit}
          onPageChange={setPage}
        />
      )}
      </div>
    </PageGuard>
  );
}
