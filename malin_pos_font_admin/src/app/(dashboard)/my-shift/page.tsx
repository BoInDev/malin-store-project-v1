"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  Receipt, DollarSign, Banknote, CreditCard,
  Printer, RefreshCcw, Wallet, TrendingUp,
} from "lucide-react";
import { employeeReportApi, pdfApi } from "@/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatNumber } from "@/lib/utils";

function StatCard({
  label, value, icon: Icon, color = "blue",
}: { label: string; value: any; icon: any; color?: string }) {
  const colors: Record<string, string> = {
    blue:   "bg-blue-50   text-blue-700",
    green:  "bg-green-50  text-green-700",
    purple: "bg-purple-50 text-purple-700",
    orange: "bg-orange-50 text-orange-700",
  };
  return (
    <Card>
      <CardContent className="pt-4 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold mt-0.5">{value ?? "—"}</p>
          </div>
          <div className={`rounded-xl p-2.5 ${colors[color]}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MyShiftPage() {
  const { data: shift, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["my-shift"],
    queryFn: () => employeeReportApi.getMyShift().then((r) => r.data.data),
    refetchInterval: 30_000,
  });

  const handlePrint = (saleId: number) => pdfApi.openPdf(pdfApi.saleReceipt(saleId));

  if (isLoading) return (
    <div className="flex items-center justify-center h-64 text-muted-foreground">ກຳລັງໂຫລດ...</div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <Wallet className="h-5 w-5 text-blue-600" /> ກະຂອງຂ້ອຍ
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">ສະຖິຕິ shift ປະຈຸບັນ</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCcw className={`h-4 w-4 mr-1 ${isFetching ? "animate-spin" : ""}`} />
            ໂຫລດໃໝ່
          </Button>
          <Link href="/sales/pos">
            <Button size="sm">← POS</Button>
          </Link>
        </div>
      </div>

      {/* No float */}
      {!shift?.float && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-4 pb-3 text-sm text-orange-700">
            ຍັງບໍ່ໄດ້ເປີດ Shift. <Link href="/cash-float" className="underline font-medium">ໄປເປີດ Shift</Link>
          </CardContent>
        </Card>
      )}

      {/* Float info */}
      {shift?.float && (
        <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white border-0">
          <CardContent className="pt-4 pb-4">
            <div className="flex justify-between items-center flex-wrap gap-3">
              <div>
                <p className="text-sm text-blue-200">Shift #{shift.float.float_id}</p>
                <p className="text-2xl font-bold">ເງິນເປີດ: {formatCurrency(shift.float.open_amount)}</p>
                <p className="text-xs text-blue-200 mt-1">
                  ເປີດເວລາ {new Date(shift.float.created_at || shift.float.open_date || Date.now()).toLocaleString("lo-LA")}
                </p>
              </div>
              <Link href="/cash-float">
                <Button variant="secondary" size="sm">ຈັດການ Shift</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="ບິນທີ່ຂາຍ"      value={shift?.sales_count}              icon={Receipt}      color="blue" />
        <StatCard label="ຍອດຂາຍລວມ"     value={formatCurrency(shift?.total_sales || 0)}   icon={TrendingUp}   color="green" />
        <StatCard label="ເງິນສົດ"         value={formatCurrency(shift?.cash_total || 0)}    icon={Banknote}     color="orange" />
        <StatCard label="ໂອນ / QR"        value={formatCurrency(shift?.transfer_total || 0)} icon={CreditCard}   color="purple" />
      </div>

      {/* Hourly chart */}
      {shift?.hourly_sales && shift.hourly_sales.some((h: any) => h.amount > 0) && (
        <Card>
          <CardHeader><CardTitle className="text-sm">ຍອດຂາຍຕາມຊົ່ວໂມງ</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-1 h-24">
              {shift.hourly_sales.map((h: any) => {
                const max = Math.max(...shift.hourly_sales.map((x: any) => x.amount));
                const pct = max > 0 ? (h.amount / max) * 100 : 0;
                return (
                  <div key={h.hour} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full flex items-end h-16">
                      <div
                        className="w-full bg-blue-500 rounded-t"
                        style={{ height: `${Math.max(2, pct)}%` }}
                        title={`${h.hour}:00 — ${formatCurrency(h.amount)}`}
                      />
                    </div>
                    {h.hour % 4 === 0 && (
                      <span className="text-[9px] text-muted-foreground">{h.hour}h</span>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent sales */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Receipt className="h-4 w-4" /> ບິນຫຼ້າສຸດ
            {shift?.cancelled_count > 0 && (
              <Badge variant="destructive" className="ml-2">{shift.cancelled_count} ຍົກເລີກ</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!shift?.recent_sales?.length ? (
            <div className="py-10 text-center text-muted-foreground text-sm">ຍັງບໍ່ມີບິນ</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ເລກບິນ</TableHead>
                  <TableHead>ເວລາ</TableHead>
                  <TableHead className="text-right">ຍອດ</TableHead>
                  <TableHead>ຊຳລະ</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shift.recent_sales.map((s: any) => (
                  <TableRow key={s.sale_item_id}
                    className={s.status_bill_id === 0 ? "opacity-50 line-through" : ""}
                  >
                    <TableCell className="font-mono text-xs">{s.sale_bill_number}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(s.add_date).toLocaleTimeString("lo-LA", { hour: "2-digit", minute: "2-digit" })}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatCurrency(s.grand_total_price)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {s.paymentType?.payment_type_name || "—"}
                    </TableCell>
                    <TableCell>
                      <Button size="icon" variant="ghost" className="h-7 w-7"
                        onClick={() => handlePrint(s.sale_item_id)}>
                        <Printer className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
