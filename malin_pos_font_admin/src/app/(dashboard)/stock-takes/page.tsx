"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus, Eye, CheckCircle, PlayCircle, Loader2,
  ClipboardList, AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { stockTakeApi, warehouseApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { formatDate, formatNumber } from "@/lib/utils";

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  open:      { label: "ເປີດ",        color: "bg-blue-100 text-blue-700" },
  counting:  { label: "ກຳລັງນັບ",   color: "bg-yellow-100 text-yellow-700" },
  completed: { label: "ສຳເລັດ",     color: "bg-green-100 text-green-700" },
  adjusted:  { label: "ປັບສຳເລັດ", color: "bg-purple-100 text-purple-700" },
  cancelled: { label: "ຍົກເລີກ",    color: "bg-gray-100 text-gray-600" },
};

function StockTakeStatus({ status }: { status: string }) {
  const cfg = STATUS_MAP[status] || { label: status, color: "bg-gray-100 text-gray-600" };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>{cfg.label}</span>;
}

export default function StockTakesPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [counting, setCounting] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["stock-takes", page],
    queryFn: () => stockTakeApi.getAll({ page, limit: 15 }).then((r) => r.data),
  });

  const completeMut = useMutation({
    mutationFn: (id: number) => stockTakeApi.complete(id),
    onSuccess: () => { toast.success("ສຳເລັດການນັບ"); qc.invalidateQueries({ queryKey: ["stock-takes"] }); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const applyMut = useMutation({
    mutationFn: (id: number) => stockTakeApi.applyAdjustments(id),
    onSuccess: () => { toast.success("ປັບສະຕັອກສຳເລັດ"); qc.invalidateQueries({ queryKey: ["stock-takes"] }); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const takes: any[] = data?.data || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="ນັບສະຕັອກ"
        description="ສ້າງ ແລະ ຈັດການການນັບສິນຄ້າໃນຄັງ"
        action={{ label: "ສ້າງການນັບ", icon: <Plus className="h-4 w-4" />, onClick: () => setCreateOpen(true) }}
      />

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
          ) : takes.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              <ClipboardList className="h-10 w-10 mx-auto mb-2 opacity-30" />
              ຍັງບໍ່ມີການນັບສະຕັອກ
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ເລກທີ</TableHead>
                  <TableHead>ຄັງ</TableHead>
                  <TableHead>ສະຖານະ</TableHead>
                  <TableHead>ວັນທີ</TableHead>
                  <TableHead className="text-right">ລາຍການ</TableHead>
                  <TableHead className="text-right">ຜິດ</TableHead>
                  <TableHead className="text-right">ຄ່າຜິດ</TableHead>
                  <TableHead className="text-right">ຈັດການ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {takes.map((t) => (
                  <TableRow key={t.stock_take_id}>
                    <TableCell className="font-mono text-xs font-semibold">{t.take_number || `ST-${t.stock_take_id}`}</TableCell>
                    <TableCell className="text-sm">{t.warehouse?.warehouse_name || "—"}</TableCell>
                    <TableCell><StockTakeStatus status={t.status} /></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{formatDate(t.take_date || t.created_at, "datetime")}</TableCell>
                    <TableCell className="text-right text-sm">{t.total_items ?? 0}</TableCell>
                    <TableCell className="text-right">
                      {t.mismatched_items > 0 ? (
                        <Badge variant="destructive" className="text-xs">{t.mismatched_items}</Badge>
                      ) : <span className="text-xs text-muted-foreground">0</span>}
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {t.total_variance ? formatNumber(t.total_variance) : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        {(t.status === "open" || t.status === "counting") && (
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-blue-600"
                            onClick={() => setCounting(t)}>
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {t.status === "counting" && (
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-green-600"
                            onClick={() => completeMut.mutate(t.stock_take_id)} disabled={completeMut.isPending}>
                            <CheckCircle className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {t.status === "completed" && (
                          <Button variant="outline" size="sm" className="h-7 text-xs text-purple-700 border-purple-300"
                            onClick={() => applyMut.mutate(t.stock_take_id)} disabled={applyMut.isPending}>
                            {applyMut.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <PlayCircle className="h-3 w-3 mr-1" />}
                            ປັບ
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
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

      <CreateStockTakeDialog open={createOpen} onOpenChange={setCreateOpen} />
      {counting && <CountingDialog take={counting} onClose={() => setCounting(null)} />}
    </div>
  );
}

// ============================================================
// Create Stock Take Dialog
// ============================================================
function CreateStockTakeDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const qc = useQueryClient();
  const [warehouseId, setWarehouseId] = useState("");
  const [notes, setNotes] = useState("");

  const { data: warehouses } = useQuery({
    queryKey: ["warehouses-all"],
    queryFn: () => warehouseApi.getAll().then((r) => r.data.data),
    enabled: open,
  });

  const createMut = useMutation({
    mutationFn: () => stockTakeApi.create({ warehouse_id: parseInt(warehouseId), notes: notes || undefined }),
    onSuccess: () => {
      toast.success("ສ້າງການນັບສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["stock-takes"] });
      onOpenChange(false);
      setWarehouseId(""); setNotes("");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) { setWarehouseId(""); setNotes(""); } }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>ສ້າງການນັບສະຕັອກ</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1">
            <Label>ຄັງສິນຄ້າ *</Label>
            <Select value={warehouseId} onValueChange={setWarehouseId}>
              <SelectTrigger><SelectValue placeholder="ເລືອກຄັງ" /></SelectTrigger>
              <SelectContent>
                {(warehouses || []).map((w: any) => (
                  <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>{w.warehouse_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>ໝາຍເຫດ</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ລາຍລະອຽດ..." />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>ຍົກເລີກ</Button>
          <Button disabled={!warehouseId || createMut.isPending} onClick={() => createMut.mutate()}>
            {createMut.isPending && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
            ສ້າງ
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// Counting Dialog
// ============================================================
function CountingDialog({ take, onClose }: { take: any; onClose: () => void }) {
  const qc = useQueryClient();

  const { data: detail, isLoading } = useQuery({
    queryKey: ["stock-take-detail", take.stock_take_id],
    queryFn: () => stockTakeApi.getById(take.stock_take_id).then((r) => r.data.data),
  });

  const [counts, setCounts] = useState<Record<number, string>>({});

  const details: any[] = detail?.details || [];

  // Save all counts then mark complete
  const saveAllMut = useMutation({
    mutationFn: async () => {
      const toSave = details.filter((d) => {
        const val = counts[d.detail_id];
        return val !== undefined && val !== String(d.actual_quantity ?? "");
      });
      for (const d of toSave) {
        await stockTakeApi.updateCount(take.stock_take_id, {
          detail_id: d.detail_id,
          actual_quantity: parseFloat(counts[d.detail_id]) || 0,
        });
      }
      await stockTakeApi.complete(take.stock_take_id);
    },
    onSuccess: () => {
      toast.success("ນັບສຳເລັດ — ກົດ 'ປັບສະຕັອກ' ເພື່ອໃຊ້ຜົນ");
      qc.invalidateQueries({ queryKey: ["stock-takes"] });
      qc.invalidateQueries({ queryKey: ["stock-take-detail", take.stock_take_id] });
      onClose();
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const allCounted = details.length > 0 && details.every((d) => {
    const val = counts[d.detail_id] ?? String(d.actual_quantity ?? "");
    return val !== "";
  });

  const hasChanges = details.some((d) => {
    const val = counts[d.detail_id];
    return val !== undefined && val !== String(d.actual_quantity ?? "");
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            ນັບສະຕັອກ — {take.take_number || `ST-${take.stock_take_id}`}
            <span className="text-sm font-normal text-muted-foreground">{take.warehouse?.warehouse_name}</span>
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="py-8 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ສິນຄ້າ</TableHead>
                <TableHead className="text-right">ລະບົບ</TableHead>
                <TableHead className="text-right w-32">ນັບໄດ້</TableHead>
                <TableHead className="text-right">ຜິດ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {details.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-sm text-muted-foreground">
                    ຄັງນີ້ຍັງບໍ່ມີສິນຄ້າ (ທຸກ product ມີ stock = 0)
                  </TableCell>
                </TableRow>
              )}
              {details.map((d) => {
                const val = counts[d.detail_id] ?? String(d.actual_quantity ?? "");
                const parsed = parseFloat(val);
                const variance = !isNaN(parsed) ? parsed - (d.system_quantity || 0) : null;
                return (
                  <TableRow key={d.detail_id} className={
                    d.actual_quantity !== null && variance !== null && variance !== 0 ? "bg-red-50/60" : ""
                  }>
                    <TableCell className="text-sm font-medium">{d.product?.item_name || "—"}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{formatNumber(d.system_quantity)}</TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="number" min={0} step="any"
                        value={val}
                        onChange={(e) => setCounts((c) => ({ ...c, [d.detail_id]: e.target.value }))}
                        onWheel={(e) => e.currentTarget.blur()}
                        className="w-28 h-8 text-sm text-right ml-auto"
                        placeholder="ໃສ່ຈຳນວນ"
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      {variance !== null && (
                        <span className={`text-sm font-semibold ${
                          variance > 0 ? "text-green-600" : variance < 0 ? "text-red-600" : "text-muted-foreground"
                        }`}>
                          {variance > 0 ? "+" : ""}{formatNumber(variance)}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}

        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>ປິດ</Button>
          {details.length > 0 && (
            <Button
              disabled={!allCounted || saveAllMut.isPending}
              onClick={() => saveAllMut.mutate()}
            >
              {saveAllMut.isPending
                ? <><Loader2 className="h-4 w-4 animate-spin mr-1" />ກຳລັງບັນທຶກ...</>
                : "ບັນທຶກ & ສຳເລັດການນັບ"
              }
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
