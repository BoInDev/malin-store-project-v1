"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, AlertTriangle, Settings, Play, Trash2, RotateCcw, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { expiryApi, warehouseApi } from "@/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/common/pagination";
import { formatNumber, formatDate } from "@/lib/utils";

type StatusFilter = "all" | "expired" | "last_chance" | "critical" | "urgent" | "warning" | "watch";

const LIMIT = 20;

// ─── Days Badge ───────────────────────────────────────────
function ExpiryDaysBadge({ days }: { days: number }) {
  if (days <= 0)  return <Badge className="bg-gray-100 text-gray-600">ໝົດ</Badge>;
  if (days <= 7)  return <Badge className="bg-red-100 text-red-700">{days} ວັນ 🔴</Badge>;
  if (days <= 14) return <Badge className="bg-red-50 text-red-600">{days} ວັນ</Badge>;
  if (days <= 30) return <Badge className="bg-orange-100 text-orange-700">{days} ວັນ</Badge>;
  if (days <= 60) return <Badge className="bg-yellow-100 text-yellow-700">{days} ວັນ</Badge>;
  return <Badge variant="outline">{days} ວັນ</Badge>;
}

// ─── Rules Dialog ─────────────────────────────────────────
function RulesDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const [deleteRuleId, setDeleteRuleId] = useState<number | null>(null);

  const { data: rules } = useQuery({
    queryKey: ["expiry-rules"],
    queryFn: () => expiryApi.getRules().then((r) => r.data.data),
    enabled: open,
  });

  const saveMut = useMutation({
    mutationFn: (rule: any) => expiryApi.saveRule(rule),
    onSuccess: () => { toast.success("ບັນທຶກສຳເລັດ"); qc.invalidateQueries({ queryKey: ["expiry-rules"] }); },
    onError: () => toast.error("ເກີດຂໍ້ຜິດພາດ"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => expiryApi.deleteRule(id),
    onSuccess: () => {
      toast.success("ລຶບສຳເລັດ");
      setDeleteRuleId(null);
      qc.invalidateQueries({ queryKey: ["expiry-rules"] });
    },
    onError: () => toast.error("ເກີດຂໍ້ຜິດພາດ"),
  });

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>ຕັ້ງຄ່າ Expiry Rules</DialogTitle>
          </DialogHeader>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rule</TableHead>
                <TableHead className="text-right">ໃກ້ໝົດ (ວັນ)</TableHead>
                <TableHead className="text-right">ສ່ວນຫຼຸດ</TableHead>
                <TableHead>ປະເພດ</TableHead>
                <TableHead>Auto</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rules?.map((r: any) => (
                <TableRow key={r.rule_id}>
                  <TableCell>
                    <span className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.status_color }} />
                      <span className="font-medium text-sm">{r.rule_name}</span>
                      <span className="text-xs text-muted-foreground">({r.status_label})</span>
                    </span>
                  </TableCell>
                  <TableCell className="text-right">&lt; {r.days_before}</TableCell>
                  <TableCell className="text-right font-medium text-red-600">{r.discount_value}{r.discount_type === "percent" ? "%" : " ກີບ"}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{r.discount_type}</Badge></TableCell>
                  <TableCell>
                    <Badge className={r.auto_apply ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}>
                      {r.auto_apply ? "Auto" : "Manual"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      onClick={() => setDeleteRuleId(r.rule_id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!rules?.length && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-6 text-sm">ບໍ່ມີ rule</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>ປິດ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteRuleId !== null}
        title="ລຶບ Rule?"
        description="Rule ຈະຖືກລຶບຖາວອນ"
        confirmLabel="ລຶບ"
        loading={deleteMut.isPending}
        onConfirm={() => deleteRuleId !== null && deleteMut.mutate(deleteRuleId)}
        onCancel={() => setDeleteRuleId(null)}
      />
    </>
  );
}

// ─── Write-off Dialog ─────────────────────────────────────
function WriteOffDialog({ stock, onClose }: { stock: any; onClose: () => void }) {
  const qc = useQueryClient();
  const [qty, setQty] = useState(String(stock?.total_quantity || ""));
  const [reason, setReason] = useState("");

  const writeMut = useMutation({
    mutationFn: () =>
      expiryApi.writeOff({
        stockId: stock.stock_id,
        productId: stock.product_id,
        warehouseId: stock.warehouse_id,
        quantity: parseFloat(qty),
        reason,
      }),
    onSuccess: () => {
      toast.success("Write-off ສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["expiry-products"] });
      qc.invalidateQueries({ queryKey: ["expiry-summary"] });
      onClose();
    },
    onError: () => toast.error("ເກີດຂໍ້ຜິດພາດ"),
  });

  return (
    <Dialog open={!!stock} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Write-off ສິນຄ້າໝົດ</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            ສິນຄ້າ: <span className="font-medium text-foreground">{stock?.product?.item_name}</span>
          </p>
          <div>
            <label className="text-sm font-medium">ຈຳນວນ (ສູງສຸດ: {stock?.total_quantity})</label>
            <Input
              className="mt-1" type="number"
              min={0.01} max={stock?.total_quantity} step="any"
              value={qty}
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(e) => setQty(e.target.value)}
            />
            {qty && (parseFloat(qty) <= 0 || parseFloat(qty) > parseFloat(stock?.total_quantity)) && (
              <p className="text-xs text-red-500 mt-1">
                ຕ້ອງ > 0 ແລະ ≤ {stock?.total_quantity}
              </p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium">ເຫດຜົນ <span className="text-destructive">*</span></label>
            <Input className="mt-1" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="ສິນຄ້າໝົດອາຍຸ..." />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>ຍົກເລີກ</Button>
          <Button
            variant="destructive"
            disabled={
              !qty || !reason.trim() || writeMut.isPending ||
              parseFloat(qty) <= 0 ||
              parseFloat(qty) > parseFloat(stock?.total_quantity)
            }
            onClick={() => writeMut.mutate()}
          >
            {writeMut.isPending ? "ກຳລັງ..." : "ຢືນຢັນ Write-off"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────
export default function ExpiryManagementPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [warehouseFilter, setWarehouseFilter] = useState("");
  const [page, setPage] = useState(1);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [writeOffStock, setWriteOffStock] = useState<any>(null);

  const { data: summary } = useQuery({
    queryKey: ["expiry-summary"],
    queryFn: () => expiryApi.getSummary().then((r) => r.data.data),
    refetchInterval: 60_000,
  });

  const { data: warehouses } = useQuery({
    queryKey: ["warehouses-all"],
    queryFn: () =>
      warehouseApi.getAll({ page: 1, limit: 99 }).then((r) => {
        const d = r.data.data;
        return Array.isArray(d) ? d : [];
      }),
  });

  const { data: expiringData, isLoading, isError } = useQuery({
    queryKey: ["expiry-products", statusFilter, warehouseFilter, page],
    queryFn: () =>
      expiryApi.getProducts({
        days_ahead: 90,
        status: statusFilter !== "all" ? statusFilter : undefined,
        warehouse_id: warehouseFilter || undefined,
        page,
        limit: LIMIT,
      }).then((r) => r.data),
    refetchInterval: 120_000,
  });

  const autoPromoMut = useMutation({
    mutationFn: () => expiryApi.runAutoPromo(),
    onSuccess: (r) => {
      const n = r.data.data?.length || 0;
      toast.success(`ສ້າງ ${n} ໂປຣໂມຊັ່ນ Auto ສຳເລັດ`);
      qc.invalidateQueries({ queryKey: ["expiry-products"] });
    },
    onError: () => toast.error("ເກີດຂໍ້ຜິດພາດ"),
  });

  const updateStatusMut = useMutation({
    mutationFn: () => expiryApi.updateStatuses(),
    onSuccess: (r) => {
      toast.success(`ອັບເດດ ${r.data.data?.changed || 0} ລາຍການ`);
      qc.invalidateQueries({ queryKey: ["expiry-summary"] });
      qc.invalidateQueries({ queryKey: ["expiry-products"] });
    },
    onError: () => toast.error("ເກີດຂໍ້ຜິດພາດ"),
  });

  const statuses: { id: StatusFilter; label: string; key: string; cls: string }[] = [
    { id: "expired",     label: "⛔ ໝົດ",      key: "expired",     cls: "text-gray-600" },
    { id: "last_chance", label: "🔴 < 7 ວັນ",  key: "last_chance", cls: "text-red-700" },
    { id: "critical",    label: "🔴 < 14 ວັນ", key: "critical",    cls: "text-red-600" },
    { id: "urgent",      label: "🟠 < 30 ວັນ", key: "urgent",      cls: "text-orange-600" },
    { id: "warning",     label: "🟡 < 60 ວັນ", key: "warning",     cls: "text-yellow-600" },
  ];

  const filterTabs: { id: StatusFilter; label: string }[] = [
    { id: "all", label: "ທັງໝົດ" },
    ...statuses.map((s) => ({ id: s.id, label: s.label })),
    { id: "watch", label: "👁 < 90 ວັນ" },
  ];

  const products: any[] = expiringData?.data || expiringData || [];
  const pagination = expiringData?.pagination;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold">ການຈັດການໃກ້ໝົດອາຍຸ</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setRulesOpen(true)}>
            <Settings className="h-4 w-4 mr-1" /> ຕັ້ງ Rules
          </Button>
          <Button variant="outline" size="sm" onClick={() => autoPromoMut.mutate()} disabled={autoPromoMut.isPending}>
            <Play className="h-4 w-4 mr-1" />
            {autoPromoMut.isPending ? "ກຳລັງ..." : "🤖 Run Auto Promo"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => updateStatusMut.mutate()} disabled={updateStatusMut.isPending}>
            <RotateCcw className="h-4 w-4 mr-1" />
            {updateStatusMut.isPending ? "ກຳລັງ..." : "Sync Status"}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-5 gap-3">
        {statuses.map((s) => (
          <Card
            key={s.id}
            className={`cursor-pointer transition-shadow hover:shadow-md ${statusFilter === s.id ? "ring-2 ring-primary" : ""}`}
            onClick={() => { setStatusFilter(s.id); setPage(1); }}
          >
            <CardContent className="pt-3 pb-2">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={`text-2xl font-bold ${s.cls}`}>{summary?.[s.key] ?? 0}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Error state */}
      {isError && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          ໂຫລດຂໍ້ມູນລົ້ມເຫລວ — ກວດການເຊື່ອມຕໍ່ ຫຼື reload ໜ້າ
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="flex gap-1 border-b flex-1">
          {filterTabs.map((t) => (
            <button
              key={t.id}
              onClick={() => { setStatusFilter(t.id); setPage(1); }}
              className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
                statusFilter === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <Select value={warehouseFilter || "all"} onValueChange={(v) => { setWarehouseFilter(v === "all" ? "" : v); setPage(1); }}>
          <SelectTrigger className="w-40 h-8 text-xs">
            <SelectValue placeholder="ທຸກສາງ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ທຸກສາງ</SelectItem>
            {warehouses?.map((w: any) => (
              <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>{w.warehouse_name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Products Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-10 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
          ) : products.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
              ບໍ່ພົບສິນຄ້າທີ່ໃກ້ໝົດອາຍຸ
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ສິນຄ້າ</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>ສາງ</TableHead>
                    <TableHead>ໝົດ</TableHead>
                    <TableHead>ເຫຼືອ</TableHead>
                    <TableHead className="text-right">ຈຳນວນ</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((item) => (
                    <TableRow
                      key={item.stock_id}
                      className={
                        item.days_left <= 0
                          ? "bg-gray-50 opacity-60"
                          : item.days_left <= 7
                          ? "bg-red-50"
                          : item.days_left <= 30
                          ? "bg-orange-50"
                          : ""
                      }
                    >
                      <TableCell>
                        <div className="font-medium text-sm">{item.product?.item_name}</div>
                        <div className="text-xs text-muted-foreground">{item.product?.item_code}</div>
                      </TableCell>
                      <TableCell className="text-xs font-mono">{item.batch_number || "—"}</TableCell>
                      <TableCell className="text-xs">{item.warehouse?.warehouse_name}</TableCell>
                      <TableCell className={`text-sm ${item.days_left <= 14 ? "text-red-600 font-bold" : ""}`}>
                        {formatDate(item.expiry_date, "date")}
                      </TableCell>
                      <TableCell><ExpiryDaysBadge days={item.days_left} /></TableCell>
                      <TableCell className="text-right font-medium">{formatNumber(item.total_quantity)}</TableCell>
                      <TableCell>
                        <Badge
                          className="text-xs capitalize"
                          style={{
                            background: item.expiry_status === "ok" ? "#d1fae5" : item.expiry_status === "watch" ? "#f3f4f6" : item.days_left <= 14 ? "#fee2e2" : item.days_left <= 30 ? "#ffedd5" : "#fef3c7",
                            color: item.expiry_status === "ok" ? "#065f46" : item.expiry_status === "watch" ? "#6b7280" : item.days_left <= 14 ? "#b91c1c" : item.days_left <= 30 ? "#c2410c" : "#92400e",
                          }}
                        >
                          {item.expiry_status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {item.days_left <= 90 && item.days_left >= 0 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs text-destructive"
                            onClick={() => setWriteOffStock(item)}
                          >
                            Write-off
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {pagination && pagination.totalPages > 1 && (
                <div className="px-4 py-3 border-t">
                  <Pagination
                    currentPage={page}
                    totalPages={pagination.totalPages}
                    totalItems={pagination.totalItems}
                    limit={LIMIT}
                    onPageChange={(p) => setPage(p)}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <RulesDialog open={rulesOpen} onClose={() => setRulesOpen(false)} />
      {writeOffStock && (
        <WriteOffDialog stock={writeOffStock} onClose={() => setWriteOffStock(null)} />
      )}
    </div>
  );
}
