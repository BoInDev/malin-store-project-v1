"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Users, Receipt, DollarSign, Award } from "lucide-react";
import { employeeReportApi } from "@/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-xl">🥇</span>;
  if (rank === 2) return <span className="text-xl">🥈</span>;
  if (rank === 3) return <span className="text-xl">🥉</span>;
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-bold text-muted-foreground">
      {rank}
    </span>
  );
}

function StatCard({ label, value, icon: Icon, color = "blue" }: { label: string; value: any; icon: any; color?: string }) {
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

export default function SalesByEmployeePage() {
  const today = new Date().toISOString().split("T")[0];
  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo]   = useState(today);
  const [applied, setApplied] = useState({ from: today, to: today });

  const { data, isLoading } = useQuery({
    queryKey: ["sales-by-employee", applied],
    queryFn: () =>
      employeeReportApi
        .getSalesByEmployee({ date_from: applied.from, date_to: applied.to })
        .then((r) => r.data.data),
  });

  const employees: any[] = data?.employees || [];
  const summary = data?.summary || {};

  const maxSales = employees.length > 0 ? Math.max(...employees.map((e) => e.total_sales || 0)) : 1;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <Award className="h-5 w-5 text-yellow-500" /> ສະຖິຕິຂາຍຕາມພະນັກງານ
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">ລາຍງານຍອດຂາຍຂອງແຕ່ລະພະນັກງານ</p>
      </div>

      {/* Filter */}
      <Card>
        <CardContent className="pt-4 pb-3">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-1">
              <Label className="text-xs">ຈາກວັນທີ</Label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-36 h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">ເຖິງວັນທີ</Label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-36 h-8 text-sm" />
            </div>
            <Button size="sm" onClick={() => setApplied({ from: dateFrom, to: dateTo })}>
              ສະແດງ
            </Button>
            <Button size="sm" variant="outline" onClick={() => {
              setDateFrom(today); setDateTo(today);
              setApplied({ from: today, to: today });
            }}>
              ວັນນີ້
            </Button>
            <Button size="sm" variant="outline" onClick={() => {
              const d = new Date();
              const first = new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split("T")[0];
              setDateFrom(first); setDateTo(today);
              setApplied({ from: first, to: today });
            }}>
              ເດືອນນີ້
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="ພະນັກງານທີ່ຂາຍ"  value={summary.employee_count ?? employees.length} icon={Users}     color="blue" />
        <StatCard label="ບິນທັງໝົດ"         value={summary.total_bills}                        icon={Receipt}    color="purple" />
        <StatCard label="ຍອດຂາຍລວມ"        value={formatCurrency(summary.total_sales || 0)}    icon={TrendingUp} color="green" />
        <StatCard label="ກົດໝາຍ / ຍົກເລີກ"  value={summary.cancelled_count ?? 0}               icon={DollarSign} color="orange" />
      </div>

      {/* Bar chart */}
      {employees.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm">ຍອດຂາຍຕາມພະນັກງານ</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {employees.slice(0, 10).map((emp, i) => {
                const pct = maxSales > 0 ? (emp.total_sales / maxSales) * 100 : 0;
                return (
                  <div key={emp.employee_id} className="flex items-center gap-3">
                    <div className="w-5 flex-shrink-0"><RankBadge rank={i + 1} /></div>
                    <div className="w-28 text-sm truncate text-muted-foreground">
                      {emp.employee_name || `EMP-${emp.employee_id}`}
                    </div>
                    <div className="flex-1 bg-muted rounded-full h-5 overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full transition-all"
                        style={{ width: `${Math.max(2, pct)}%` }}
                      />
                    </div>
                    <div className="w-28 text-right text-sm font-semibold">
                      {formatCurrency(emp.total_sales)}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Table */}
      <Card>
        <CardHeader><CardTitle className="text-sm">ລາຍລະອຽດ</CardTitle></CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-10 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
          ) : employees.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">ບໍ່ມີຂໍ້ມູນ</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>ພະນັກງານ</TableHead>
                  <TableHead className="text-right">ບິນ</TableHead>
                  <TableHead className="text-right">ຍອດຂາຍ</TableHead>
                  <TableHead className="text-right">ເງິນສົດ</TableHead>
                  <TableHead className="text-right">ໂອນ/QR</TableHead>
                  <TableHead className="text-right">ສະເລ່ຍ/ບິນ</TableHead>
                  <TableHead className="text-right">ຍົກເລີກ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((emp, i) => (
                  <TableRow key={emp.employee_id}>
                    <TableCell><RankBadge rank={i + 1} /></TableCell>
                    <TableCell>
                      <div className="font-medium">{emp.employee_name || "—"}</div>
                      <div className="text-xs text-muted-foreground">{emp.position_name || ""}</div>
                    </TableCell>
                    <TableCell className="text-right">{emp.bills_count ?? 0}</TableCell>
                    <TableCell className="text-right font-semibold text-green-700">
                      {formatCurrency(emp.total_sales)}
                    </TableCell>
                    <TableCell className="text-right text-sm">{formatCurrency(emp.cash_total)}</TableCell>
                    <TableCell className="text-right text-sm">{formatCurrency(emp.transfer_total)}</TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {emp.bills_count > 0 ? formatCurrency((emp.total_sales || 0) / emp.bills_count) : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {emp.cancelled_count > 0 ? (
                        <Badge variant="destructive" className="text-xs">{emp.cancelled_count}</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">0</span>
                      )}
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
