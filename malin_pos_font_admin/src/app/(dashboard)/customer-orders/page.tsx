"use client";

import { useState, useEffect } from "react";
import { PageGuard } from "@/components/Permission/PageGuard";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ShoppingBag,
  RefreshCw,
  Eye,
  CheckCircle2,
  Truck,
  PackageCheck,
  XCircle,
  Clock,
  TrendingUp,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown,
  BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";
import { adminOrderApi } from "@/api";
import { formatCurrency, formatDate, getImageUrl } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, Column } from "@/components/common/data-table";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/customer-orders/StatusBadge";
import { OrderDetailDialog } from "@/components/customer-orders/OrderDetailDialog";
import { ConfirmOrderDialog } from "@/components/customer-orders/ConfirmOrderDialog";
import { CancelOrderDialog } from "@/components/customer-orders/CancelOrderDialog";

// ============================================
// Types
// ============================================
interface CustomerOrder {
  sale_item_id: number;
  sale_bill_number: string;
  status_bill_id: number;
  payment_status_id: number;
  grand_total_price: number;
  total_bill: number;
  vat_id: number;
  bill_discount_price: number;
  netsale_values: number;
  add_date: string;
  payment_date?: string;
  payment_description?: string;
  payment_slip?: string | null;
  cancel_reason?: string | null;
  refund_status?: string | null;
  cancel_previous_status?: number | null;
  customer?: { customer_id: number; first_name: string; last_name: string; phone_number: string };
  paymentType?: { payment_type_name: string };
  paymentStatus?: { payment_status_name: string };
  details: Array<{
    sale_item_detail_id: number;
    item_product_id: number;
    quantity: number;
    unit_price: number;
    discount_amount: number;
    total_price: number;
    product: { item_name: string; item_code: string; image?: string };
  }>;
}

// ============================================
// Status Tabs config
// ============================================
const STATUS_TABS = [
  { label: "ທັງໝົດ", value: null },
  { label: "ລໍຖ້າ", value: 1 },
  { label: "ຢືນຢັນແລ້ວ", value: 2 },
  { label: "ກຳລັງສົ່ງ", value: 3 },
  { label: "ສຳເລັດ", value: 4 },
  { label: "ຍົກເລີກ", value: 0 },
  { label: "ຂໍຍົກເລີກ", value: 5 },
];

// ============================================
// Main Page
// ============================================
export default function CustomerOrdersPage() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();

  // Filters
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<number | null>(() => {
    const s = searchParams.get("status");
    return s !== null ? parseInt(s) : null;
  });
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Sync tab when ?status= changes (e.g. from notification link)
  useEffect(() => {
    const s = searchParams.get("status");
    setActiveTab(s !== null ? parseInt(s) : null);
    setPage(1);
  }, [searchParams]);
  const debouncedSearch = useDebounce(search);

  // Dialog state
  const [detailOrderId, setDetailOrderId] = useState<number | null>(null);
  const [confirmOrder, setConfirmOrder] = useState<CustomerOrder | null>(null);
  const [cancelOrder, setCancelOrder] = useState<CustomerOrder | null>(null);

  // Fetch full order detail (includes details + payment_slip)
  const { data: detailOrder, isLoading: detailLoading } = useQuery({
    queryKey: ["customer-order-detail", detailOrderId],
    queryFn: () => adminOrderApi.getById(detailOrderId!).then((r) => r.data?.data),
    enabled: !!detailOrderId,
    staleTime: 0,
    refetchOnMount: "always",
  });

  // ============================================
  // Queries
  // ============================================
  const { data: statsData } = useQuery({
    queryKey: ["customer-orders-stats"],
    queryFn: () => adminOrderApi.getStats().then((r) => r.data?.data),
    refetchInterval: 30_000,
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["customer-orders", page, debouncedSearch, activeTab, dateFrom, dateTo],
    queryFn: () =>
      adminOrderApi
        .getAll({
          page,
          limit: 10,
          search: debouncedSearch || undefined,
          status_bill_id: activeTab !== null ? activeTab : undefined,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
        })
        .then((r) => r.data),
    refetchInterval: 15_000,
  });

  // ============================================
  // Mutations (ship/deliver inline from table)
  // ============================================
  const shipMutation = useMutation({
    mutationFn: (id: number) => adminOrderApi.ship(id),
    onSuccess: () => {
      toast.success("ອັບເດດການສົ່ງສຳເລັດ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const deliverMutation = useMutation({
    mutationFn: (id: number) => adminOrderApi.deliver(id),
    onSuccess: () => {
      toast.success("ສຳເລັດການຈັດສົ່ງ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const approveCancelMut = useMutation({
    mutationFn: (id: number) => adminOrderApi.approveCancel(id),
    onSuccess: () => {
      toast.success("ອະນຸຍາດຍົກເລີກສຳເລັດ — ລໍຖ້າໂອນຄືນ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      queryClient.invalidateQueries({ queryKey: ["customer-order-detail"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const rejectCancelMut = useMutation({
    mutationFn: (id: number) => adminOrderApi.rejectCancel(id),
    onSuccess: () => {
      toast.success("ປະຕິເສດຄຳຂໍຍົກເລີກ — Order ກັບຄືນສະຖານະເດີມ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      queryClient.invalidateQueries({ queryKey: ["customer-order-detail"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const markRefundedMut = useMutation({
    mutationFn: (id: number) => adminOrderApi.markRefunded(id),
    onSuccess: () => {
      toast.success("ບັນທຶກການໂອນຄືນສຳເລັດ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      queryClient.invalidateQueries({ queryKey: ["customer-order-detail"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const handleTabChange = (val: number | null) => {
    setActiveTab(val);
    setPage(1);
  };

  // ============================================
  // Table columns
  // ============================================
  const columns: Column<CustomerOrder>[] = [
    {
      key: "sale_bill_number",
      header: "ໃບບິນ",
      render: (r) => (
        <span className="font-mono text-sm font-medium text-primary">{r.sale_bill_number}</span>
      ),
    },
    {
      key: "customer",
      header: "ລູກຄ້າ",
      render: (r) => {
        const name = r.customer
          ? `${r.customer.first_name} ${r.customer.last_name}`
          : "ລູກຄ້າທົ່ວໄປ";
        const initials = r.customer
          ? `${r.customer.first_name[0]}${r.customer.last_name[0]}`.toUpperCase()
          : "G";
        return (
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium leading-tight">{name}</p>
              {r.customer?.phone_number && (
                <p className="text-xs text-muted-foreground">{r.customer.phone_number}</p>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: "details",
      header: "ສິນຄ້າ",
      render: (r) => (
        <span className="text-sm text-muted-foreground">
          {r.details?.length || 0} ລາຍການ
        </span>
      ),
    },
    {
      key: "grand_total_price",
      header: "ຍອດລວມ",
      render: (r) => (
        <span className="font-semibold">{formatCurrency(r.grand_total_price)}</span>
      ),
    },
    {
      key: "paymentType",
      header: "ວິທີຊຳລະ",
      render: (r) => (
        <span className="text-sm">{r.paymentType?.payment_type_name || "-"}</span>
      ),
    },
    {
      key: "status_bill_id",
      header: "ສະຖານະ",
      render: (r) => <StatusBadge status={r.status_bill_id} />,
    },
    {
      key: "add_date",
      header: "ວັນທີສັ່ງ",
      render: (r) => (
        <span className="text-sm text-muted-foreground">{formatDate(r.add_date, "datetime")}</span>
      ),
    },
    {
      key: "actions",
      header: "ຈັດການ",
      render: (r) => (
        <div className="flex items-center gap-1">
          {/* View */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title="ເບິ່ງລາຍລະອຽດ"
            onClick={(e) => { e.stopPropagation(); setDetailOrderId(r.sale_item_id); }}
          >
            <Eye className="h-4 w-4" />
          </Button>

          {/* Confirm (pending only) */}
          {r.status_bill_id === 1 && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              title="ຢືນຢັນ"
              onClick={(e) => { e.stopPropagation(); setConfirmOrder(r); }}
            >
              <CheckCircle2 className="h-4 w-4" />
            </Button>
          )}

          {/* Ship (confirmed only) */}
          {r.status_bill_id === 2 && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
              title="ສົ່ງສິນຄ້າ"
              disabled={shipMutation.isPending}
              onClick={(e) => { e.stopPropagation(); shipMutation.mutate(r.sale_item_id); }}
            >
              <Truck className="h-4 w-4" />
            </Button>
          )}

          {/* Deliver (shipping only) */}
          {r.status_bill_id === 3 && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
              title="ສຳເລັດ"
              disabled={deliverMutation.isPending}
              onClick={(e) => { e.stopPropagation(); deliverMutation.mutate(r.sale_item_id); }}
            >
              <PackageCheck className="h-4 w-4" />
            </Button>
          )}

          {/* Cancel request: approve / reject */}
          {r.status_bill_id === 5 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                title="ອະນຸຍາດຍົກເລີກ"
                disabled={approveCancelMut.isPending}
                onClick={(e) => { e.stopPropagation(); approveCancelMut.mutate(r.sale_item_id); }}
              >
                <ThumbsUp className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-orange-500 hover:text-orange-600 hover:bg-orange-50"
                title="ປະຕິເສດ"
                disabled={rejectCancelMut.isPending}
                onClick={(e) => { e.stopPropagation(); rejectCancelMut.mutate(r.sale_item_id); }}
              >
                <ThumbsDown className="h-4 w-4" />
              </Button>
            </>
          )}

          {/* Mark refunded (cancelled + refund pending) */}
          {r.status_bill_id === 0 && r.refund_status === "pending" && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              title="ໂອນຄືນແລ້ວ"
              disabled={markRefundedMut.isPending}
              onClick={(e) => { e.stopPropagation(); markRefundedMut.mutate(r.sale_item_id); }}
            >
              <BadgeCheck className="h-4 w-4" />
            </Button>
          )}

          {/* Cancel (1,2,3 only — not 0,4,5) */}
          {r.status_bill_id !== 4 && r.status_bill_id !== 0 && r.status_bill_id !== 5 && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
              title="ຍົກເລີກ"
              onClick={(e) => { e.stopPropagation(); setCancelOrder(r); }}
            >
              <XCircle className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  // ============================================
  // Stats
  // ============================================
  const stats = [
    {
      label: "ລໍຖ້າຢືນຢັນ",
      value: statsData?.pending_count ?? "-",
      icon: Clock,
      color: "text-yellow-600 bg-yellow-50",
      border: "border-yellow-200",
    },
    {
      label: "ຂໍຍົກເລີກ",
      value: statsData?.cancel_request_count ?? "-",
      icon: AlertTriangle,
      color: "text-red-600 bg-red-50",
      border: (statsData?.cancel_request_count ?? 0) > 0 ? "border-red-400 ring-1 ring-red-400" : "border-red-200",
    },
    {
      label: "ກຳລັງສົ່ງ",
      value: statsData?.shipping_count ?? "-",
      icon: Truck,
      color: "text-purple-600 bg-purple-50",
      border: "border-purple-200",
    },
    {
      label: "ຍອດຂາຍມື້ນີ້",
      value: statsData ? formatCurrency(statsData.today_revenue) : "-",
      icon: TrendingUp,
      color: "text-green-600 bg-green-50",
      border: "border-green-200",
      wide: true,
    },
  ];

  return (
    <PageGuard page="/customer-orders" action="view">
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="ຄຳສັ່ງຊື້ຈາກລູກຄ້າ"
        description="ຈັດການຄຳສັ່ງຊື້ທີ່ສ້າງຈາກ Customer Web"
      >
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4" />
          ໂຫຼດໃໝ່
        </Button>
      </PageHeader>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className={cn("p-4 border", s.border)}>
              <div className="flex items-center gap-3">
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", s.color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-lg font-bold leading-tight">{s.value}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg border bg-muted/30 p-1">
        {STATUS_TABS.map((tab) => {
          const tabCountMap: Record<number, number> = {
            1: statsData?.pending_count ?? 0,
            2: statsData?.confirmed_count ?? 0,
            3: statsData?.shipping_count ?? 0,
            4: statsData?.delivered_count ?? 0,
            0: statsData?.cancelled_count ?? 0,
            5: statsData?.cancel_request_count ?? 0,
          };
          const badgeColor: Record<number, string> = {
            1: "bg-yellow-500",
            2: "bg-blue-500",
            3: "bg-purple-500",
            4: "bg-green-500",
            0: "bg-red-400",
            5: "bg-red-600",
          };
          const count = tab.value !== null ? tabCountMap[tab.value] : 0;
          return (
            <button
              key={String(tab.value)}
              onClick={() => handleTabChange(tab.value)}
              className={cn(
                "flex items-center rounded-md px-3 py-1.5 text-sm font-medium transition-all",
                activeTab === tab.value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
              {count > 0 && tab.value !== null && (
                <span className={cn("ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white", badgeColor[tab.value])}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            placeholder="ຄົ້ນຫາໃບບິນ..."
          />
        </div>
        <div className="flex gap-2">
          <div className="space-y-1">
            <Label className="text-xs">ຈາກວັນທີ</Label>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">ຫາວັນທີ</Label>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
              className="h-9 text-sm"
            />
          </div>
          {(dateFrom || dateTo) && (
            <div className="flex items-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setDateFrom(""); setDateTo(""); setPage(1); }}
              >
                ລ້າງ
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={data?.data || []}
        loading={isLoading}
        emptyMessage="ບໍ່ມີຄຳສັ່ງຊື້"
        onRowClick={(row) => setDetailOrderId(row.sale_item_id)}
      />

      {/* Pagination */}
      {data?.pagination && (
        <Pagination
          currentPage={data.pagination.currentPage}
          totalPages={data.pagination.totalPages}
          totalItems={data.pagination.totalItems}
          limit={data.pagination.limit}
          onPageChange={setPage}
        />
      )}

      {/* Dialogs */}
      <OrderDetailDialog
        open={!!detailOrderId}
        onOpenChange={(v) => !v && setDetailOrderId(null)}
        order={detailLoading ? null : (detailOrder ?? null)}
        isLoading={detailLoading}
        onConfirm={() => { setConfirmOrder(detailOrder ?? null); setDetailOrderId(null); }}
        onCancel={() => { setCancelOrder(detailOrder ?? null); setDetailOrderId(null); }}
      />

      <ConfirmOrderDialog
        open={!!confirmOrder}
        onOpenChange={(v) => !v && setConfirmOrder(null)}
        order={confirmOrder}
      />

      <CancelOrderDialog
        open={!!cancelOrder}
        onOpenChange={(v) => !v && setCancelOrder(null)}
        order={cancelOrder}
      />
    </div>
    </PageGuard>
  );
}
