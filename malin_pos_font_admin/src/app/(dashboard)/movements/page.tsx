"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowDownCircle, ArrowUpCircle, ArrowRightLeft, Filter } from "lucide-react";
import { movementDetailApi, warehouseApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { formatNumber, formatDate } from "@/lib/utils";

function MovementBadge({ movement }: { movement: any }) {
  const isPositive = movement?.is_positive === 1 || movement?.movement_type === "in";
  const isTransfer = movement?.movement_type === "transfer";
  if (isTransfer) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
      <ArrowRightLeft className="h-3 w-3" /> ໂອນ
    </span>
  );
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
      isPositive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
    }`}>
      {isPositive ? <ArrowDownCircle className="h-3 w-3" /> : <ArrowUpCircle className="h-3 w-3" />}
      {movement?.movement_type_name || (isPositive ? "ເຂົ້າ" : "ອອກ")}
    </span>
  );
}

export default function MovementsPage() {
  const [page, setPage] = useState(1);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo,   setDateTo]   = useState("");
  const [warehouseId, setWarehouseId] = useState("all");
  const [applied, setApplied] = useState({ from: "", to: "", wh: "all" });

  const { data, isLoading } = useQuery({
    queryKey: ["movements", page, applied],
    queryFn: () =>
      movementDetailApi.getAll({
        page, limit: 20,
        date_from:    applied.from || undefined,
        date_to:      applied.to   || undefined,
        warehouse_id: applied.wh !== "all" ? applied.wh : undefined,
      }).then((r) => r.data),
  });

  const { data: warehouses } = useQuery({
    queryKey: ["warehouses-all"],
    queryFn: () => warehouseApi.getAll().then((r) => r.data.data),
  });

  const movements: any[] = data?.data || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="ການເຄື່ອນໄຫວສະຕັອກ"
        description="ປະຫວັດການເຄື່ອນໄຫວສິນຄ້າທັງໝົດ"
      />

      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-3">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <Label className="text-xs">ຈາກວັນທີ</Label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-36 h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">ເຖິງວັນທີ</Label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-36 h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">ຄັງ</Label>
              <Select value={warehouseId} onValueChange={setWarehouseId}>
                <SelectTrigger className="w-40 h-8 text-sm"><SelectValue placeholder="ທັງໝົດ" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ທັງໝົດ</SelectItem>
                  {(warehouses || []).map((w: any) => (
                    <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>{w.warehouse_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button size="sm" onClick={() => { setPage(1); setApplied({ from: dateFrom, to: dateTo, wh: warehouseId }); }}>
              <Filter className="h-3.5 w-3.5 mr-1" /> ຟິລເຕີ
            </Button>
            <Button size="sm" variant="outline" onClick={() => {
              setDateFrom(""); setDateTo(""); setWarehouseId("all");
              setApplied({ from: "", to: "", wh: "all" });
            }}>
              ລ້າງ
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
          ) : movements.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">ບໍ່ມີຂໍ້ມູນ</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ເລກທີ</TableHead>
                  <TableHead>ວັນທີ</TableHead>
                  <TableHead>ສິນຄ້າ</TableHead>
                  <TableHead>ປະເພດ</TableHead>
                  <TableHead>ຈາກ</TableHead>
                  <TableHead>ໄປ</TableHead>
                  <TableHead className="text-right">ຈຳນວນ</TableHead>
                  <TableHead className="text-right">ຍອດຫຼັງ</TableHead>
                  <TableHead>ອ້າງອີງ</TableHead>
                  <TableHead>ຜູ້ດຳເນີນ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movements.map((m) => {
                  const qty = parseFloat(m.quantity_change || 0);
                  return (
                    <TableRow key={m.movement_id}>
                      <TableCell className="font-mono text-xs">{m.movement_number || `M-${m.movement_id}`}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(m.created_at, "datetime")}
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="font-medium">{m.product?.item_name || "—"}</div>
                      </TableCell>
                      <TableCell>
                        <MovementBadge movement={m.movementType || m} />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {m.fromWarehouse?.warehouse_name || "—"}
                      </TableCell>
                      <TableCell className="text-xs">
                        {m.toWarehouse?.warehouse_name || m.warehouse?.warehouse_name || "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`font-semibold text-sm ${qty >= 0 ? "text-green-600" : "text-red-600"}`}>
                          {qty >= 0 ? "+" : ""}{formatNumber(qty)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-sm">{formatNumber(parseFloat(m.balance_after || 0))}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {m.reference_type && (
                          <Badge variant="outline" className="text-xs">{m.reference_type}</Badge>
                        )}
                        {m.reference_number && <div className="font-mono mt-0.5">{m.reference_number}</div>}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {m.performer?.employee_name || m.employee?.employee_name ||
                          (m.employee ? `${m.employee.first_name} ${m.employee.last_name}` : "—")}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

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
  );
}
