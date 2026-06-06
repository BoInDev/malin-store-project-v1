"use client";

import { useMemo } from "react";
import {
  DollarSign,
  Package,
  ShoppingCart,
  Users,
  TrendingUp,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { reportApi, saleApi } from "@/api";
import { formatCurrency, formatNumber, formatDate } from "@/lib/utils";

const LAO_DAYS = ["ອາ", "ຈ", "ອ", "ພ", "ພຫ", "ສຸ", "ສ"];

const PAYMENT_STATUS: Record<number, { label: string; cls: string }> = {
  1: { label: "ຈ່າຍແລ້ວ", cls: "bg-green-100 text-green-700" },
  2: { label: "ລໍຖ້າຈ່າຍ", cls: "bg-yellow-100 text-yellow-700" },
  3: { label: "ຈ່າຍບາງສ່ວນ", cls: "bg-orange-100 text-orange-700" },
};

function getLast7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return d.toISOString().split("T")[0];
  });
}

export default function DashboardPage() {
  const last7 = useMemo(() => getLast7Days(), []);
  const dateFrom = last7[0];
  const dateTo = last7[6];

  const { data: dashboard, isLoading: dashLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => reportApi.getDashboard().then((r) => r.data?.data),
    refetchInterval: 60_000,
  });

  const { data: topProducts, isLoading: topLoading } = useQuery({
    queryKey: ["top-products-dashboard"],
    queryFn: () => reportApi.getTopProducts(5).then((r) => r.data?.data || []),
    refetchInterval: 60_000,
  });

  const { data: salesByDate } = useQuery({
    queryKey: ["sales-by-date-dashboard", dateFrom, dateTo],
    queryFn: () =>
      saleApi
        .getSummaryByDate({ from: dateFrom, to: dateTo })
        .then((r) => r.data?.data || []),
    refetchInterval: 60_000,
  });

  const chartData = useMemo(() => {
    return last7.map((dateStr) => {
      const found = (salesByDate as any[])?.find((r) => r.date === dateStr);
      const d = new Date(dateStr + "T00:00:00");
      return {
        name: LAO_DAYS[d.getDay()],
        sales: parseFloat(found?.total_revenue || 0),
      };
    });
  }, [last7, salesByDate]);

  const stats = [
    {
      title: "ຍອດຂາຍວັນນີ້",
      value: dashboard?.today_sales?.total_revenue ?? 0,
      icon: DollarSign,
      color: "from-blue-500 to-blue-600",
      isCurrency: true,
    },
    {
      title: "ບິລວັນນີ້",
      value: dashboard?.today_sales?.total_bills ?? 0,
      icon: ShoppingCart,
      color: "from-purple-500 to-purple-600",
    },
    {
      title: "ສິນຄ້າທັງໝົດ",
      value: dashboard?.total_products ?? 0,
      icon: Package,
      color: "from-green-500 to-green-600",
    },
    {
      title: "ລູກຄ້າທັງໝົດ",
      value: dashboard?.total_customers ?? 0,
      icon: Users,
      color: "from-orange-500 to-orange-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">ໜ້າຫຼັກ</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            ພາບລວມການດຳເນີນງານຂອງຮ້ານ Malin Store
          </p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
          >
            <Card className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl bg-gradient-to-br ${stat.color} p-3`}>
                    <stat.icon className="h-5 w-5 text-white" />
                  </div>
                  {dashLoading && (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                </div>
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="mt-1 text-2xl font-bold">
                    {dashLoading
                      ? "—"
                      : stat.isCurrency
                      ? formatCurrency(stat.value)
                      : formatNumber(stat.value)}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Sales chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>ຍອດຂາຍ 7 ວັນຫຼ້າສຸດ</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                ຍອດຂາຍລາຍວັນ (ສະເພາະທີ່ຊຳລະແລ້ວ)
              </p>
            </div>
            <span className="flex items-center gap-1 text-xs">
              <span className="h-2 w-2 rounded-full bg-blue-500" /> ຍອດຂາຍ
            </span>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="cSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis
                  className="text-xs"
                  tickFormatter={(v) =>
                    v === 0 ? "0" : `${(v / 1_000_000).toFixed(1)}M`
                  }
                />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                  }}
                  formatter={(v: number) => [formatCurrency(v), "ຍອດຂາຍ"]}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#cSales)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top products */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>ສິນຄ້າຂາຍດີ</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">5 ອັນດັບສູງສຸດ</p>
          </CardHeader>
          <CardContent>
            {topLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : !topProducts?.length ? (
              <p className="py-8 text-center text-sm text-muted-foreground">ຍັງບໍ່ມີຂໍ້ມູນ</p>
            ) : (
              <div className="space-y-4">
                {(topProducts as any[]).map((p, i) => (
                  <div key={p.item_product_id ?? i} className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        i === 0
                          ? "bg-yellow-100 text-yellow-700"
                          : i === 1
                          ? "bg-slate-100 text-slate-700"
                          : i === 2
                          ? "bg-orange-100 text-orange-700"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {i + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {p.product?.item_name ?? "-"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ຂາຍ {formatNumber(p.total_sold)} ຫົວໜ່ວຍ
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold">
                      {formatCurrency(p.total_revenue)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent orders */}
      <Card>
        <CardHeader>
          <CardTitle>ບິລຫຼ້າສຸດ</CardTitle>
        </CardHeader>
        <CardContent>
          {dashLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : !dashboard?.recent_orders?.length ? (
            <p className="py-8 text-center text-sm text-muted-foreground">ຍັງບໍ່ມີຂໍ້ມູນ</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="pb-3 font-medium">ໃບບິນ</th>
                    <th className="pb-3 font-medium">ລູກຄ້າ</th>
                    <th className="pb-3 font-medium">ມູນຄ່າ</th>
                    <th className="pb-3 font-medium">ສະຖານະ</th>
                    <th className="pb-3 font-medium">ວັນທີ</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {(dashboard.recent_orders as any[]).map((row) => {
                    const ps = PAYMENT_STATUS[row.payment_status_id] ?? {
                      label: "—",
                      cls: "bg-muted text-muted-foreground",
                    };
                    const customerName = row.customer
                      ? `${row.customer.first_name} ${row.customer.last_name}`
                      : "Walk-in";
                    return (
                      <tr key={row.sale_item_id} className="border-b last:border-0">
                        <td className="py-3 font-medium">{row.sale_bill_number}</td>
                        <td className="py-3">{customerName}</td>
                        <td className="py-3 font-semibold">
                          {formatCurrency(row.grand_total_price)}
                        </td>
                        <td className="py-3">
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${ps.cls}`}>
                            {ps.label}
                          </span>
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {formatDate(row.add_date, "datetime")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
