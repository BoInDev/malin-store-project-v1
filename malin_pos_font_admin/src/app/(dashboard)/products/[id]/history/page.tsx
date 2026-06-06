"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowLeft, ArrowDownCircle, ArrowUpCircle, ArrowRightLeft } from "lucide-react";
import { movementDetailApi, productApi } from "@/api";
import { Pagination } from "@/components/common/pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { formatNumber, formatDate } from "@/lib/utils";
import { useState } from "react";

function MovementBadge({ m }: { m: any }) {
  const type = m.movement_type || "";
  const isPositive = m.movementType?.is_positive === 1;
  if (type === "transfer-out" || type === "transfer-in" || type.includes("transfer")) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
        <ArrowRightLeft className="h-3 w-3" />
        {type === "transfer-in" ? "ໂອນເຂົ້າ" : "ໂອນອອກ"}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
      isPositive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
    }`}>
      {isPositive ? <ArrowDownCircle className="h-3 w-3" /> : <ArrowUpCircle className="h-3 w-3" />}
      {m.movementType?.movement_type_name || (isPositive ? "ເຂົ້າ" : "ອອກ")}
    </span>
  );
}

export default function ProductHistoryPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const productId = parseInt(id);
  const [page, setPage] = useState(1);

  const { data: product } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => productApi.getById(productId).then((r) => r.data.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["product-movements", productId, page],
    queryFn: () =>
      movementDetailApi.getByProduct(productId, { page, limit: 20 }).then((r) => r.data),
  });

  const movements: any[] = data?.data || [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/products">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-semibold">
            ປະຫວັດການເຄື່ອນໄຫວ — {product?.item_name || `ສິນຄ້າ #${productId}`}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {product?.category?.item_category_name && (
              <span>{product.category.item_category_name} · </span>
            )}
            ລາຍການທັງໝົດ: {data?.pagination?.totalItems ?? "—"}
          </p>
        </div>
      </div>

      {/* Summary cards */}
      {movements.length > 0 && (() => {
        const inTotal  = movements.filter((m) => (m.movementType?.is_positive === 1)).reduce((s, m) => s + Math.abs(parseFloat(m.quantity_change || 0)), 0);
        const outTotal = movements.filter((m) => (m.movementType?.is_positive === 0)).reduce((s, m) => s + Math.abs(parseFloat(m.quantity_change || 0)), 0);
        return (
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-4 pb-3">
                <p className="text-xs text-muted-foreground">ເຂົ້າ (ໜ້ານີ້)</p>
                <p className="text-xl font-bold text-green-600">+{formatNumber(inTotal)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-3">
                <p className="text-xs text-muted-foreground">ອອກ (ໜ້ານີ້)</p>
                <p className="text-xl font-bold text-red-600">-{formatNumber(outTotal)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-3">
                <p className="text-xs text-muted-foreground">ຍອດລ່າສຸດ</p>
                <p className="text-xl font-bold">{movements[0] ? formatNumber(parseFloat(movements[0].balance_after || 0)) : "—"}</p>
              </CardContent>
            </Card>
          </div>
        );
      })()}

      {/* Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">ລາຍການເຄື່ອນໄຫວ</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-10 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
          ) : movements.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">ບໍ່ມີປະຫວັດ</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ເລກທີ</TableHead>
                  <TableHead>ວັນທີ</TableHead>
                  <TableHead>ປະເພດ</TableHead>
                  <TableHead>ຄັງ</TableHead>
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
                      <TableCell><MovementBadge m={m} /></TableCell>
                      <TableCell className="text-xs">
                        {m.toWarehouse?.warehouse_name || m.warehouse?.warehouse_name || "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`font-semibold text-sm ${qty >= 0 ? "text-green-600" : "text-red-600"}`}>
                          {qty >= 0 ? "+" : ""}{formatNumber(qty)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-sm">{formatNumber(parseFloat(m.balance_after || 0))}</TableCell>
                      <TableCell className="text-xs">
                        {m.reference_type && (
                          <Badge variant="outline" className="text-xs">{m.reference_type}</Badge>
                        )}
                        {m.reference_number && <div className="font-mono mt-0.5">{m.reference_number}</div>}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {m.performer?.employee_name ||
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
