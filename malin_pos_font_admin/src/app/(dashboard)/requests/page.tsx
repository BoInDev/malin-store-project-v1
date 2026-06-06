"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus, Eye, CheckCircle, XCircle, Clock, Truck, PackageCheck,
  ArrowRightLeft, Loader2, Package, AlertTriangle, ArrowRight, Search,
} from "lucide-react";
import { toast } from "sonner";
import { requestWorkflowApi, warehouseApi, productApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
import { useDebounce } from "@/hooks/use-debounce";
import { formatDate, formatNumber } from "@/lib/utils";
import { PageGuard } from "@/components/Permission/PageGuard";
import { Can } from "@/components/Permission/Can";

// ============================================================
// Status helpers
// ============================================================
const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  pending:   { label: "ລໍຖ້າ",       color: "bg-yellow-100 text-yellow-700", icon: Clock },
  approved:  { label: "ອະນຸມັດ",      color: "bg-blue-100 text-blue-700",    icon: CheckCircle },
  rejected:  { label: "ປະຕິເສດ",     color: "bg-red-100 text-red-700",      icon: XCircle },
  picking:   { label: "ກຳລັງຈັດ",    color: "bg-purple-100 text-purple-700", icon: Truck },
  completed: { label: "ສຳເລັດ",      color: "bg-green-100 text-green-700",  icon: PackageCheck },
  cancelled: { label: "ຍົກເລີກ",     color: "bg-gray-100 text-gray-600",    icon: XCircle },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] || { label: status, color: "bg-gray-100 text-gray-600", icon: Clock };
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>
      <Icon className="h-3 w-3" /> {cfg.label}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  if (priority === "urgent") return <Badge variant="destructive" className="text-xs">ດ່ວນ</Badge>;
  if (priority === "high")   return <Badge className="text-xs bg-orange-500">ສູງ</Badge>;
  return null;
}

// ============================================================
// Main Page
// ============================================================
export default function RequestsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const debouncedSearch = useDebounce(search);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewing, setViewing] = useState<any>(null);
  const [rejectOpen, setRejectOpen] = useState<{ id: number } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [pickOpen, setPickOpen] = useState<any>(null);

  const { data: stats } = useQuery({
    queryKey: ["request-stats"],
    queryFn: () => requestWorkflowApi.getStats().then((r) => r.data.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["requests", page, debouncedSearch, statusFilter],
    queryFn: () =>
      requestWorkflowApi.getAll({
        page, limit: 15,
        search: debouncedSearch || undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
      }).then((r) => r.data),
  });

  const approveMut = useMutation({
    mutationFn: (id: number) => requestWorkflowApi.approve(id),
    onSuccess: () => { toast.success("ອະນຸມັດສຳເລັດ"); qc.invalidateQueries({ queryKey: ["requests"] }); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const rejectMut = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      requestWorkflowApi.reject(id, { reason }),
    onSuccess: () => {
      toast.success("ປະຕິເສດສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["requests"] });
      setRejectOpen(null); setRejectReason("");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const startPickMut = useMutation({
    mutationFn: (id: number) => requestWorkflowApi.startPicking(id),
    onSuccess: () => { toast.success("ເລີ່ມຈັດສຳເລັດ"); qc.invalidateQueries({ queryKey: ["requests"] }); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const receiveMut = useMutation({
    mutationFn: (id: number) => requestWorkflowApi.receive(id),
    onSuccess: () => { toast.success("ຮັບສຳເລັດ"); qc.invalidateQueries({ queryKey: ["requests"] }); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const cancelMut = useMutation({
    mutationFn: (id: number) => requestWorkflowApi.cancel(id),
    onSuccess: () => { toast.success("ຍົກເລີກສຳເລັດ"); qc.invalidateQueries({ queryKey: ["requests"] }); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const requests: any[] = data?.data || [];

  return (
    <PageGuard page="/requests" action="view">
    <div className="space-y-5">
      <PageHeader
        title="ຄຳຂໍໂອນສິນຄ້າ"
        description="ຄຸ້ມຄອງການໂອນສິນຄ້າລະຫວ່າງຄັງ"
      >
        <Can page="/requests" action="create">
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> ສ້າງຄຳຂໍ
          </Button>
        </Can>
      </PageHeader>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => setStatusFilter(statusFilter === key ? "all" : key)}
              className={`rounded-lg p-3 text-left border transition-colors ${
                statusFilter === key ? "border-blue-500 bg-blue-50" : "bg-card hover:bg-muted"
              }`}
            >
              <p className="text-xs text-muted-foreground">{cfg.label}</p>
              <p className="text-xl font-bold">{stats[key] ?? 0}</p>
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="ຄົ້ນຫາ REQ-..." />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36 h-9">
            <SelectValue placeholder="ສະຖານະ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ທັງໝົດ</SelectItem>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
          ) : requests.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">ບໍ່ມີຄຳຂໍ</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ເລກທີ</TableHead>
                  <TableHead>ຈາກ → ໄປ</TableHead>
                  <TableHead>ສະຖານະ</TableHead>
                  <TableHead>ວັນທີ</TableHead>
                  <TableHead>ຜູ້ຂໍ</TableHead>
                  <TableHead className="text-right">ຈັດການ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((r) => (
                  <TableRow key={r.request_id}>
                    <TableCell>
                      <div className="font-mono text-xs font-semibold">{r.request_number || r.request_bill || `REQ-${r.request_id}`}</div>
                      <PriorityBadge priority={r.priority} />
                    </TableCell>
                    <TableCell className="text-sm">
                      <span className="text-muted-foreground">{r.fromWarehouse?.warehouse_name || "—"}</span>
                      <span className="mx-1">→</span>
                      <span className="font-medium">{r.toWarehouse?.warehouse_name || r.warehouse?.warehouse_name || "—"}</span>
                    </TableCell>
                    <TableCell><StatusBadge status={r.status || "pending"} /></TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(r.request_date || r.created_at, "datetime")}
                    </TableCell>
                    <TableCell className="text-sm">
                      {r.creator
                        ? `${r.creator.first_name} ${r.creator.last_name}`.trim()
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setViewing(r)}>
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        {r.status === "pending" && (
                          <Can page="/requests" action="approve">
                            <>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-green-600"
                                title="ອະນຸມັດ"
                                onClick={() => approveMut.mutate(r.request_id)} disabled={approveMut.isPending}>
                                <CheckCircle className="h-3.5 w-3.5" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600"
                                title="ປະຕິເສດ"
                                onClick={() => setRejectOpen({ id: r.request_id })}>
                                <XCircle className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          </Can>
                        )}
                        {r.status === "approved" && (
                          <Can page="/requests" action="edit">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-purple-600"
                              title="ເລີ່ມຈັດ"
                              onClick={() => startPickMut.mutate(r.request_id)} disabled={startPickMut.isPending}>
                              <Truck className="h-3.5 w-3.5" />
                            </Button>
                          </Can>
                        )}
                        {r.status === "picking" && (
                          <Can page="/requests" action="edit">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-blue-600"
                              title="ຈັດຄົບ"
                              onClick={async () => {
                                try {
                                  const res = await requestWorkflowApi.getById(r.request_id);
                                  setPickOpen(res.data?.data ?? r);
                                } catch {
                                  setPickOpen(r);
                                }
                              }}>
                              <PackageCheck className="h-3.5 w-3.5" />
                            </Button>
                          </Can>
                        )}
                        {r.status === "ready" && !r.received_by && (
                          <Can page="/requests" action="edit">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-green-600"
                              title="ຮັບສິນຄ້າ"
                              onClick={() => receiveMut.mutate(r.request_id)} disabled={receiveMut.isPending}>
                              <ArrowRightLeft className="h-3.5 w-3.5" />
                            </Button>
                          </Can>
                        )}
                        {(r.status === "pending" || r.status === "approved") && (
                          <Can page="/requests" action="delete">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-500"
                              title="ຍົກເລີກ"
                              onClick={() => cancelMut.mutate(r.request_id)} disabled={cancelMut.isPending}>
                              <XCircle className="h-3.5 w-3.5" />
                            </Button>
                          </Can>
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

      {/* View detail */}
      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              ລາຍລະອຽດ {viewing?.request_number || viewing?.request_bill}
            </DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted p-4 text-sm">
                <div><p className="text-muted-foreground text-xs">ສະຖານະ</p><StatusBadge status={viewing.status || "pending"} /></div>
                <div><p className="text-muted-foreground text-xs">ວັນທີ</p><p className="font-medium">{formatDate(viewing.request_date || viewing.created_at, "datetime")}</p></div>
                <div><p className="text-muted-foreground text-xs">ຈາກ</p><p className="font-medium">{viewing.fromWarehouse?.warehouse_name || "—"}</p></div>
                <div><p className="text-muted-foreground text-xs">ໄປ</p><p className="font-medium">{viewing.toWarehouse?.warehouse_name || viewing.warehouse?.warehouse_name || "—"}</p></div>
                {viewing.notes && <div className="col-span-2"><p className="text-muted-foreground text-xs">ໝາຍເຫດ</p><p>{viewing.notes}</p></div>}
                {viewing.reject_reason && <div className="col-span-2 text-red-700"><p className="text-xs">ເຫດຜົນປະຕິເສດ</p><p>{viewing.reject_reason}</p></div>}
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ສິນຄ້າ</TableHead>
                    <TableHead className="text-right">ຂໍ</TableHead>
                    <TableHead className="text-right">ອະນຸມັດ</TableHead>
                    <TableHead className="text-right">ຈັດ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(viewing.details || viewing.requestDetails || []).map((d: any) => (
                    <TableRow key={d.request_detail_id || d.id}>
                      <TableCell>{d.product?.item_name || d.item?.item_name || "—"}</TableCell>
                      <TableCell className="text-right">{formatNumber(d.quantity_requested || d.request_values)}</TableCell>
                      <TableCell className="text-right">{formatNumber(d.quantity_approved)}</TableCell>
                      <TableCell className="text-right">{formatNumber(d.quantity_picked)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject dialog */}
      <Dialog open={!!rejectOpen} onOpenChange={(o) => { if (!o) { setRejectOpen(null); setRejectReason(""); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>ປະຕິເສດຄຳຂໍ</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Label>ເຫດຜົນ *</Label>
            <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} placeholder="ລະບຸເຫດຜົນ..." />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setRejectOpen(null); setRejectReason(""); }}>ຍົກເລີກ</Button>
            <Button variant="destructive"
              disabled={!rejectReason.trim() || rejectMut.isPending}
              onClick={() => rejectOpen && rejectMut.mutate({ id: rejectOpen.id, reason: rejectReason })}>
              {rejectMut.isPending && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
              ຢືນຢັນປະຕິເສດ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Complete picking dialog */}
      {pickOpen && (
        <CompletePickingDialog
          request={pickOpen}
          onClose={() => setPickOpen(null)}
          onDone={() => { setPickOpen(null); qc.invalidateQueries({ queryKey: ["requests"] }); }}
        />
      )}

      <CreateRequestDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
    </PageGuard>
  );
}

// ============================================================
// Complete Picking Dialog
// ============================================================
function CompletePickingDialog({ request, onClose, onDone }: { request: any; onClose: () => void; onDone: () => void }) {
  const details = request.details || request.requestDetails || [];
  const [quantities, setQuantities] = useState<Record<number, number>>(() => {
    const init: Record<number, number> = {};
    details.forEach((d: any) => {
      init[d.request_detail_id || d.id] = d.quantity_approved ?? d.quantity_requested ?? d.request_values ?? 0;
    });
    return init;
  });

  const pickedList = Object.entries(quantities).map(([id, qty]) => ({
    detail_id: parseInt(id),
    quantity_picked: qty,
  }));
  const hasAnyQty = pickedList.some((p) => p.quantity_picked > 0);

  const completeMut = useMutation({
    mutationFn: () => {
      if (!hasAnyQty) throw new Error("ຕ້ອງໃສ່ຈຳນວນ > 0 ຢ່າງໜ້ອຍ 1 ລາຍການ");
      return requestWorkflowApi.completePicking(request.request_id, { picked_items: pickedList });
    },
    onSuccess: () => { toast.success("ຈັດສຳເລັດ — ໂອນສິນຄ້າແລ້ວ"); onDone(); },
    onError: (e: any) => toast.error(e?.message || e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>ຢືນຢັນການຈັດສິນຄ້າ</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">ກວດສອບຈຳນວນສິນຄ້າທີ່ຈັດໄດ້</p>
          {details.map((d: any) => {
            const detailId = d.request_detail_id || d.id;
            return (
              <div key={detailId} className="flex items-center gap-3">
                <div className="flex-1 text-sm">{d.product?.item_name || "—"}</div>
                <div className="text-xs text-muted-foreground w-16 text-right">ຂໍ: {d.quantity_approved ?? d.quantity_requested ?? d.request_values}</div>
                <Input
                  type="number" min={0}
                  className="w-24 h-8 text-sm"
                  value={quantities[detailId] ?? 0}
                  onChange={(e) => setQuantities((q) => ({ ...q, [detailId]: parseFloat(e.target.value) || 0 }))}
                  onWheel={(e) => e.currentTarget.blur()}
                />
              </div>
            );
          })}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>ຍົກເລີກ</Button>
          <Button onClick={() => completeMut.mutate()} disabled={completeMut.isPending || !hasAnyQty}>
            {completeMut.isPending && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
            ຢືນຢັນ — ໂອນສິນຄ້າ
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// Create Request Dialog
// ============================================================
const PRIORITY_OPTIONS = [
  { value: "low",    label: "ຕ່ຳ",      color: "text-slate-500" },
  { value: "normal", label: "ປົກກະຕິ",  color: "text-blue-500"  },
  { value: "high",   label: "ສູງ",      color: "text-orange-500"},
  { value: "urgent", label: "ດ່ວນ !",   color: "text-red-600"   },
];

function CreateRequestDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const qc = useQueryClient();
  const [fromWarehouseId, setFromWarehouseId] = useState("");
  const [toWarehouseId, setToWarehouseId]     = useState("");
  const [priority, setPriority]               = useState("normal");
  const [notes, setNotes]                     = useState("");
  const [items, setItems] = useState<{ product_id: string; qty: number; name: string; code?: string }[]>([]);
  const [productSearch, setProductSearch]     = useState("");
  const [newProductId, setNewProductId]       = useState("");
  const [newQty, setNewQty]                   = useState(1);

  const resetForm = () => {
    setItems([]); setFromWarehouseId(""); setToWarehouseId("");
    setNotes(""); setPriority("normal"); setProductSearch(""); setNewProductId(""); setNewQty(1);
  };

  const { data: warehouses = [] } = useQuery({
    queryKey: ["warehouses-all"],
    queryFn: () => warehouseApi.getAll().then((r) => r.data.data ?? []),
    enabled: open,
  });

  const { data: products = [] } = useQuery({
    queryKey: ["products-all-simple"],
    queryFn: () => productApi.getAll({ limit: 999 }).then((r) => r.data.data ?? []),
    enabled: open,
  });

  const filteredProducts = productSearch.trim()
    ? products.filter((p: any) =>
        p.item_name?.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.item_code?.toLowerCase().includes(productSearch.toLowerCase())
      )
    : products;

  const createMut = useMutation({
    mutationFn: () =>
      requestWorkflowApi.create({
        from_warehouse_id: parseInt(fromWarehouseId),
        to_warehouse_id:   parseInt(toWarehouseId),
        priority,
        notes: notes.trim() || undefined,
        items: items.map((i) => ({ item_product_id: parseInt(i.product_id), quantity_requested: i.qty })),
      }),
    onSuccess: () => {
      toast.success("ສ້າງຄຳຂໍໂອນສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["requests"] });
      qc.invalidateQueries({ queryKey: ["request-stats"] });
      onOpenChange(false);
      resetForm();
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const addItem = () => {
    if (!newProductId || newQty < 1) return;
    const prod = products.find((p: any) => String(p.item_product_id) === newProductId);
    if (!prod) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === newProductId);
      if (existing) return prev.map((i) =>
        i.product_id === newProductId ? { ...i, qty: i.qty + newQty } : i
      );
      return [...prev, { product_id: newProductId, qty: newQty, name: prod.item_name, code: prod.item_code }];
    });
    setNewProductId(""); setNewQty(1); setProductSearch("");
  };

  const fromOptions = warehouses.filter((w: any) => String(w.warehouse_id) !== toWarehouseId);
  const toOptions   = warehouses.filter((w: any) => String(w.warehouse_id) !== fromWarehouseId);
  const canSubmit   = !!fromWarehouseId && !!toWarehouseId && items.length > 0 && !createMut.isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) resetForm(); }}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5" />
            ສ້າງຄຳສັ່ງໂອນສິນຄ້າ
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* ── ຈາກ → ໄປ ── */}
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1.5">
              <Label className="text-xs font-semibold">ຈາກຄັງ (ຕົ້ນທາງ) *</Label>
              <Select value={fromWarehouseId} onValueChange={setFromWarehouseId}>
                <SelectTrigger>
                  <SelectValue placeholder="ເລືອກຄັງສົ່ງ..." />
                </SelectTrigger>
                <SelectContent>
                  {fromOptions.map((w: any) => (
                    <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>
                      {w.warehouse_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center pb-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            <div className="flex-1 space-y-1.5">
              <Label className="text-xs font-semibold">ໄປຄັງ (ປາຍທາງ) *</Label>
              <Select value={toWarehouseId} onValueChange={setToWarehouseId}>
                <SelectTrigger>
                  <SelectValue placeholder="ເລືອກຄັງຮັບ..." />
                </SelectTrigger>
                <SelectContent>
                  {toOptions.map((w: any) => (
                    <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>
                      {w.warehouse_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* ── ລາຍການສິນຄ້າ ── */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold">ສິນຄ້າທີ່ຕ້ອງການ *</Label>

            {/* search + add row */}
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  value={productSearch}
                  onChange={(e) => { setProductSearch(e.target.value); setNewProductId(""); }}
                  placeholder="ຄົ້ນຫາສິນຄ້າ..."
                  className="pl-8"
                />
              </div>
              <Input
                type="number" min={1}
                value={newQty}
                onChange={(e) => setNewQty(Math.max(1, parseInt(e.target.value) || 1))}
                onWheel={(e) => e.currentTarget.blur()}
                className="w-20"
                placeholder="ຈຳນວນ"
              />
              <Button size="sm" onClick={addItem} disabled={!newProductId} className="px-3">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* product search results */}
            {productSearch && filteredProducts.length > 0 && !newProductId && (
              <div className="rounded-md border bg-popover shadow-md overflow-hidden">
                <div className="max-h-44 overflow-y-auto">
                  {filteredProducts.slice(0, 20).map((p: any) => (
                    <button
                      key={p.item_product_id}
                      type="button"
                      onClick={() => { setNewProductId(String(p.item_product_id)); setProductSearch(p.item_name); }}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-accent text-left"
                    >
                      <span>{p.item_name}</span>
                      {p.item_code && <span className="text-xs text-muted-foreground">{p.item_code}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {productSearch && filteredProducts.length === 0 && (
              <p className="text-xs text-muted-foreground px-1">ບໍ່ພົບສິນຄ້າ "{productSearch}"</p>
            )}

            {/* items list */}
            {items.length > 0 ? (
              <div className="rounded-lg border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left px-3 py-1.5 text-xs text-muted-foreground font-medium">ສິນຄ້າ</th>
                      <th className="text-right px-3 py-1.5 text-xs text-muted-foreground font-medium w-24">ຈຳນວນ</th>
                      <th className="w-8" />
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {items.map((item, idx) => (
                      <tr key={item.product_id} className={idx % 2 === 0 ? "" : "bg-muted/20"}>
                        <td className="px-3 py-2">
                          <p className="font-medium leading-tight">{item.name}</p>
                          {item.code && <p className="text-xs text-muted-foreground">{item.code}</p>}
                        </td>
                        <td className="px-3 py-2 text-right">
                          <Input
                            type="number" min={1}
                            value={item.qty}
                            onChange={(e) => setItems((prev) =>
                              prev.map((i) => i.product_id === item.product_id
                                ? { ...i, qty: Math.max(1, parseInt(e.target.value) || 1) }
                                : i
                              )
                            )}
                            onWheel={(e) => e.currentTarget.blur()}
                            className="w-20 h-7 text-sm text-right ml-auto"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <Button
                            variant="ghost" size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-red-500"
                            onClick={() => setItems((prev) => prev.filter((i) => i.product_id !== item.product_id))}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t bg-muted/30">
                    <tr>
                      <td className="px-3 py-1.5 text-xs text-muted-foreground">{items.length} ລາຍການ</td>
                      <td colSpan={2} />
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 rounded-lg border border-dashed py-6 text-center">
                <Package className="h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">ຍັງບໍ່ມີສິນຄ້າ — ຄົ້ນຫາ ແລ້ວກົດ +</p>
              </div>
            )}
          </div>

          {/* ── ຄວາມດ່ວນ + ໝາຍເຫດ ── */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">ຄວາມດ່ວນ</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRIORITY_OPTIONS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      <span className={p.color}>{p.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">ໝາຍເຫດ</Label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ໝາຍເຫດ (ທາງເລືອກ)..."
              />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" onClick={() => { onOpenChange(false); resetForm(); }}>
            ຍົກເລີກ
          </Button>
          <Button disabled={!canSubmit} onClick={() => createMut.mutate()}>
            {createMut.isPending
              ? <><Loader2 className="h-4 w-4 animate-spin mr-1" />ກຳລັງສ້າງ...</>
              : <><ArrowRightLeft className="h-4 w-4 mr-1" />ສ້າງຄຳຂໍ</>
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
