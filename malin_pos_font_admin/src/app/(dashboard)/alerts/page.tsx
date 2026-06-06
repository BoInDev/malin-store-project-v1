"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle, PackageX, Clock, ArrowRightLeft, RefreshCcw,
} from "lucide-react";
import { alertApi } from "@/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { formatNumber, formatDate } from "@/lib/utils";

function AlertCount({ count, color }: { count: number; color: string }) {
  if (!count) return <span className="text-2xl font-bold text-muted-foreground">0</span>;
  return <span className={`text-2xl font-bold ${color}`}>{count}</span>;
}

export default function AlertsPage() {
  const [tab, setTab] = useState<"low-stock" | "expiring" | "requests">("low-stock");

  const { data: summary, refetch: refetchSummary } = useQuery({
    queryKey: ["alerts-summary"],
    queryFn: () => alertApi.getSummary().then((r) => r.data.data),
    refetchInterval: 60_000,
  });

  const { data: lowStockData, isLoading: loadingLow, refetch: refetchLow } = useQuery({
    queryKey: ["alerts-low-stock"],
    queryFn: () => alertApi.getLowStock().then((r) => r.data.data),
    enabled: tab === "low-stock",
  });

  const { data: expiringData, isLoading: loadingExp, refetch: refetchExp } = useQuery({
    queryKey: ["alerts-expiring"],
    queryFn: () => alertApi.getExpiring().then((r) => r.data.data),
    enabled: tab === "expiring",
  });

  const { data: urgentData, isLoading: loadingUrg, refetch: refetchUrg } = useQuery({
    queryKey: ["alerts-urgent"],
    queryFn: () => alertApi.getUrgentRequests().then((r) => r.data.data),
    enabled: tab === "requests",
  });

  const handleRefresh = () => {
    refetchSummary();
    if (tab === "low-stock") refetchLow();
    if (tab === "expiring") refetchExp();
    if (tab === "requests") refetchUrg();
  };

  const lowStock:  any[] = lowStockData  || [];
  const expiring:  any[] = expiringData   || [];
  const urgent:    any[] = urgentData     || [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" /> ການແຈ້ງເຕືອນ
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">ສະຕັອກຕ່ຳ, ໝົດອາຍຸ ແລະ ຄຳຂໍດ່ວນ</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh}>
          <RefreshCcw className="h-4 w-4 mr-1" /> ໂຫລດໃໝ່
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button onClick={() => setTab("low-stock")}
          className={`rounded-xl border p-4 text-left transition-colors ${tab === "low-stock" ? "border-orange-400 bg-orange-50" : "bg-card hover:bg-muted"}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">ສະຕັອກຕ່ຳ</p>
              <AlertCount count={summary?.low_stock_count ?? lowStock.length} color="text-orange-600" />
            </div>
            <div className="rounded-xl p-2.5 bg-orange-100 text-orange-600">
              <PackageX className="h-5 w-5" />
            </div>
          </div>
        </button>

        <button onClick={() => setTab("expiring")}
          className={`rounded-xl border p-4 text-left transition-colors ${tab === "expiring" ? "border-red-400 bg-red-50" : "bg-card hover:bg-muted"}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">ໃກ້ໝົດອາຍຸ (30ວ)</p>
              <AlertCount count={summary?.expiring_count ?? expiring.length} color="text-red-600" />
            </div>
            <div className="rounded-xl p-2.5 bg-red-100 text-red-600">
              <Clock className="h-5 w-5" />
            </div>
          </div>
        </button>

        <button onClick={() => setTab("requests")}
          className={`rounded-xl border p-4 text-left transition-colors ${tab === "requests" ? "border-purple-400 bg-purple-50" : "bg-card hover:bg-muted"}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">ຄຳຂໍດ່ວນ</p>
              <AlertCount count={summary?.urgent_request_count ?? urgent.length} color="text-purple-600" />
            </div>
            <div className="rounded-xl p-2.5 bg-purple-100 text-purple-600">
              <ArrowRightLeft className="h-5 w-5" />
            </div>
          </div>
        </button>
      </div>

      {/* Tab content */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">
            {tab === "low-stock" && "ສິນຄ້າໃກ້ໝົດ / ຕ່ຳກ່ວາ min"}
            {tab === "expiring" && "ສິນຄ້າໃກ້ໝົດອາຍຸ (30 ວັນ)"}
            {tab === "requests" && "ຄຳຂໍດ່ວນທີ່ລໍຖ້າ"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">

          {/* Low stock */}
          {tab === "low-stock" && (
            loadingLow ? <div className="py-10 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
            : lowStock.length === 0 ? <div className="py-10 text-center text-sm text-muted-foreground text-green-600">✓ ສະຕັອກທຸກລາຍການສົ່ງ</div>
            : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ສິນຄ້າ</TableHead>
                    <TableHead>ຄັງ</TableHead>
                    <TableHead className="text-right">ຍອດປະຈຸບັນ</TableHead>
                    <TableHead className="text-right">Min</TableHead>
                    <TableHead className="text-right">ຂາດ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lowStock.map((item, i) => {
                    const qty     = parseFloat(item.total_quantity ?? item.current_quantity ?? 0);
                    const minQty  = parseFloat(item.min_quantity ?? 0);
                    const deficit = Math.max(0, minQty - qty);
                    return (
                      <TableRow key={i}>
                        <TableCell className="font-medium text-sm">
                          {item.item_product_name || item.item_name || "—"}
                          {item.item_product_code && (
                            <span className="block text-xs text-muted-foreground">{item.item_product_code}</span>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{item.warehouse_name || "—"}</TableCell>
                        <TableCell className="text-right">
                          <span className={`font-semibold ${qty <= 0 ? "text-red-600" : "text-orange-500"}`}>
                            {formatNumber(qty)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right text-sm">{formatNumber(minQty)}</TableCell>
                        <TableCell className="text-right">
                          {deficit > 0 && <Badge variant="destructive" className="text-xs">{formatNumber(deficit)}</Badge>}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )
          )}

          {/* Expiring */}
          {tab === "expiring" && (
            loadingExp ? <div className="py-10 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
            : expiring.length === 0 ? <div className="py-10 text-center text-sm text-muted-foreground text-green-600">✓ ບໍ່ມີສິນຄ້າໃກ້ໝົດອາຍຸ</div>
            : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ສິນຄ້າ</TableHead>
                    <TableHead>ຄັງ</TableHead>
                    <TableHead className="text-right">ຈຳນວນ</TableHead>
                    <TableHead>ໝົດອາຍຸ</TableHead>
                    <TableHead className="text-right">ອີກ (ວັນ)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expiring.map((item, i) => {
                    const daysLeft = item.days_until_expiry ?? Math.floor(
                      (new Date(item.expiry_date).getTime() - Date.now()) / 86400000
                    );
                    return (
                      <TableRow key={i}>
                        <TableCell className="font-medium text-sm">{item.item_name || "—"}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{item.warehouse_name || "—"}</TableCell>
                        <TableCell className="text-right text-sm">{formatNumber(item.quantity)}</TableCell>
                        <TableCell className="text-sm">{formatDate(item.expiry_date, "date")}</TableCell>
                        <TableCell className="text-right">
                          <Badge
                            variant={daysLeft <= 7 ? "destructive" : "outline"}
                            className="text-xs"
                          >
                            {daysLeft}d
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )
          )}

          {/* Urgent requests */}
          {tab === "requests" && (
            loadingUrg ? <div className="py-10 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
            : urgent.length === 0 ? <div className="py-10 text-center text-sm text-muted-foreground text-green-600">✓ ບໍ່ມີຄຳຂໍດ່ວນ</div>
            : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ເລກທີ</TableHead>
                    <TableHead>ຈາກ → ໄປ</TableHead>
                    <TableHead>ຜູ້ຂໍ</TableHead>
                    <TableHead>ວັນທີ</TableHead>
                    <TableHead>ຄວາມດ່ວນ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {urgent.map((r) => (
                    <TableRow key={r.request_id}>
                      <TableCell className="font-mono text-xs">{r.request_number || r.request_bill}</TableCell>
                      <TableCell className="text-sm">
                        <span className="text-muted-foreground">{r.fromWarehouse?.warehouse_name || "—"}</span>
                        <span className="mx-1">→</span>
                        <span className="font-medium">{r.toWarehouse?.warehouse_name || "—"}</span>
                      </TableCell>
                      <TableCell className="text-sm">{r.creator?.employee_name || "—"}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(r.created_at, "datetime")}</TableCell>
                      <TableCell>
                        {r.priority === "urgent" ? (
                          <Badge variant="destructive" className="text-xs">ດ່ວນ</Badge>
                        ) : (
                          <Badge className="text-xs bg-orange-500">ສູງ</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          )}

        </CardContent>
      </Card>
    </div>
  );
}
