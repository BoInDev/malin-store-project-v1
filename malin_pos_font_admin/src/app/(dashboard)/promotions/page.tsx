"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Tag, Calendar, Percent, Banknote, Gift, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { promotionApi, productApi, categoryApi } from "@/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/common/pagination";
import { formatNumber, formatDate } from "@/lib/utils";

type PromoFilter = "all" | "active" | "manual" | "expiry_auto" | "expired";

function PromoTypeBadge({ type }: { type: string }) {
  const cfg: Record<string, { label: string; icon: any; cls: string }> = {
    percent: { label: "% ສ່ວນຫຼຸດ",  icon: Percent,  cls: "bg-blue-100 text-blue-700" },
    fixed:   { label: "ຈຳນວນ",       icon: Banknote, cls: "bg-green-100 text-green-700" },
    bogo:    { label: "ຊື້ X ໄດ້ Y", icon: Gift,     cls: "bg-purple-100 text-purple-700" },
  };
  const c = cfg[type] || cfg.percent;
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${c.cls}`}>
      <Icon className="h-3 w-3" />{c.label}
    </span>
  );
}

// ─── Promotion Dialog ─────────────────────────────────────
function PromotionDialog({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing: any | null;
}) {
  const qc = useQueryClient();

  const defaultForm = () => ({
    promo_name: "",
    promo_type: "percent",
    discount_value: "",
    min_qty: 1,
    min_amount: 0,
    max_discount: "",
    buy_qty: "",
    get_qty: "",
    start_date: new Date().toISOString().slice(0, 16),
    end_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 16),
    is_active: true,
    apply_to: "all",
    usage_limit: "",
    items: [],
  });

  const toDatetimeLocal = (dt: any): string => {
    if (!dt) return "";
    try {
      const d = new Date(dt);
      if (isNaN(d.getTime())) return "";
      // Format: YYYY-MM-DDTHH:mm (required by datetime-local input)
      return d.toISOString().slice(0, 16);
    } catch { return ""; }
  };

  const sanitizeForm = (data: any) => ({
    ...data,
    discount_value: data.discount_value ?? "",
    max_discount:   data.max_discount ?? "",
    buy_qty:        data.buy_qty ?? "",
    get_qty:        data.get_qty ?? "",
    usage_limit:    data.usage_limit ?? "",
    start_date: toDatetimeLocal(data.start_date) || new Date().toISOString().slice(0, 16),
    end_date:   toDatetimeLocal(data.end_date)   || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 16),
  });

  const [form, setForm] = useState<any>(sanitizeForm({ ...defaultForm(), ...(editing || {}) }));

  useEffect(() => {
    if (open) setForm(sanitizeForm({ ...defaultForm(), ...(editing || {}) }));
  }, [open, editing]);

  const { data: products } = useQuery({
    queryKey: ["products-all-small"],
    queryFn: () => productApi.getAll({ limit: 999, status_id: 1 }).then((r) => r.data.data),
    enabled: form.apply_to === "product",
  });

  const { data: categories } = useQuery({
    queryKey: ["categories-all"],
    queryFn: () => categoryApi.getAll().then((r) => r.data.data),
    enabled: form.apply_to === "category",
  });

  const setField = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const saveMut = useMutation({
    mutationFn: () =>
      editing
        ? promotionApi.update(editing.promo_id, form)
        : promotionApi.create(form),
    onSuccess: () => {
      toast.success(editing ? "ອັບເດດສຳເລັດ" : "ສ້າງໂປຣໂມຊັ່ນສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["promotions"] });
      qc.invalidateQueries({ queryKey: ["promo-stats"] });
      onClose();
    },
    onError: () => toast.error("ເກີດຂໍ້ຜິດພາດ"),
  });

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? "ແກ້ໄຂໂປຣໂມຊັ່ນ" : "ສ້າງໂປຣໂມຊັ່ນໃໝ່"}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-sm font-medium">ຊື່ໂປຣໂມຊັ່ນ *</label>
            <Input className="mt-1" value={form.promo_name} onChange={(e) => setField("promo_name", e.target.value)} placeholder="ຊື່ໂປຣ..." />
          </div>

          <div>
            <label className="text-sm font-medium">ປະເພດ</label>
            <Select value={form.promo_type} onValueChange={(v) => setField("promo_type", v)}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="percent">% ສ່ວນຫຼຸດ</SelectItem>
                <SelectItem value="fixed">ຈຳນວນທີ່ຕ້ອງຫຼຸດ</SelectItem>
                <SelectItem value="bogo">ຊື້ X ໄດ້ Y ຟຣີ</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {form.promo_type !== "bogo" && (
            <div>
              <label className="text-sm font-medium">
                {form.promo_type === "percent" ? "ສ່ວນຫຼຸດ (%) *" : "ສ່ວນຫຼຸດ (ກີບ) *"}
              </label>
              <Input
                className="mt-1" type="number" min={0}
                max={form.promo_type === "percent" ? 100 : undefined}
                placeholder={form.promo_type === "percent" ? "1 – 100" : "0"}
                value={form.discount_value}
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => {
                  let v = parseFloat(e.target.value);
                  if (form.promo_type === "percent" && v > 100) v = 100;
                  if (v < 0) v = 0;
                  setField("discount_value", isNaN(v) ? "" : String(v));
                }}
              />
              {form.promo_type === "percent" && form.discount_value && (parseFloat(form.discount_value) <= 0 || parseFloat(form.discount_value) > 100) && (
                <p className="text-xs text-red-500 mt-1">ສ່ວນຫຼຸດຕ້ອງຢູ່ລະຫວ່າງ 1 – 100%</p>
              )}
            </div>
          )}

          {form.promo_type === "bogo" && (
            <>
              <div>
                <label className="text-sm font-medium">ຊື້ (Buy) *</label>
                <Input className="mt-1" type="number" min={1} placeholder="ຈຳນວນທີ່ຕ້ອງຊື້"
                  value={form.buy_qty} onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => setField("buy_qty", Math.max(1, parseInt(e.target.value) || 1))} />
              </div>
              <div>
                <label className="text-sm font-medium">ໄດ້ຟຣີ (Get) *</label>
                <Input className="mt-1" type="number" min={1} placeholder="ຈຳນວນທີ່ໄດ້ຟຣີ"
                  value={form.get_qty} onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => setField("get_qty", Math.max(1, parseInt(e.target.value) || 1))} />
              </div>
            </>
          )}

          <div>
            <label className="text-sm font-medium">ສ່ວນຫຼຸດສູງສຸດ (cap, ຫວ່າງ = ບໍ່ຈຳກັດ)</label>
            <Input className="mt-1" type="number" min={0} value={form.max_discount}
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(e) => setField("max_discount", e.target.value)} />
          </div>

          <div>
            <label className="text-sm font-medium">ຈຳກັດການໃຊ້ (ຫວ່າງ = ບໍ່ຈຳກັດ)</label>
            <Input className="mt-1" type="number" min={1} value={form.usage_limit}
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(e) => setField("usage_limit", e.target.value)} />
          </div>

          <div>
            <label className="text-sm font-medium">ເລີ່ມ *</label>
            <Input className="mt-1" type="datetime-local" value={form.start_date}
              onChange={(e) => setField("start_date", e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">ສິ້ນສຸດ *</label>
            <Input
              className={`mt-1 ${form.end_date && form.start_date && form.end_date <= form.start_date ? "border-red-500" : ""}`}
              type="datetime-local" value={form.end_date}
              onChange={(e) => setField("end_date", e.target.value)}
            />
            {form.end_date && form.start_date && form.end_date <= form.start_date && (
              <p className="text-xs text-red-500 mt-1">ວັນສິ້ນສຸດຕ້ອງຫຼັງວັນເລີ່ມ</p>
            )}
          </div>

          <div className="col-span-2">
            <label className="text-sm font-medium">ໃຊ້ກັບ</label>
            <Select value={form.apply_to} onValueChange={(v) => setField("apply_to", v)}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ທຸກສິນຄ້າ</SelectItem>
                <SelectItem value="category">ຕາມໝວດ</SelectItem>
                <SelectItem value="product">ສະເພາະສິນຄ້າ</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {form.apply_to === "product" && (
            <div className="col-span-2">
              <label className="text-sm font-medium">ເລືອກສິນຄ້າ</label>
              <div className="mt-1 max-h-40 overflow-y-auto rounded border p-2 space-y-1">
                {products?.map((p: any) => (
                  <label key={p.item_product_id} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={(form.items || []).some((i: any) => i.item_product_id === p.item_product_id)}
                      onChange={(e) => {
                        const cur: any[] = form.items || [];
                        setField("items", e.target.checked
                          ? [...cur, { item_product_id: p.item_product_id }]
                          : cur.filter((i) => i.item_product_id !== p.item_product_id));
                      }}
                    />
                    {p.item_name}
                    <span className="text-muted-foreground text-xs">{p.item_code}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {form.apply_to === "category" && (
            <div className="col-span-2">
              <label className="text-sm font-medium">ເລືອກໝວດ</label>
              <div className="mt-1 max-h-40 overflow-y-auto rounded border p-2 space-y-1">
                {categories?.map((c: any) => (
                  <label key={c.item_product_category_id} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={(form.items || []).some((i: any) => i.item_product_category_id === c.item_product_category_id)}
                      onChange={(e) => {
                        const cur: any[] = form.items || [];
                        setField("items", e.target.checked
                          ? [...cur, { item_product_category_id: c.item_product_category_id }]
                          : cur.filter((i) => i.item_product_category_id !== c.item_product_category_id));
                      }}
                    />
                    {c.item_product_category_name}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="col-span-2 flex items-center gap-3">
            <Switch checked={form.is_active} onCheckedChange={(v) => setField("is_active", v)} />
            <span className="text-sm">{form.is_active ? "Active" : "ປິດ"}</span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>ຍົກເລີກ</Button>
          <Button
            disabled={
              saveMut.isPending ||
              !form.promo_name ||
              (form.promo_type !== "bogo" && (!form.discount_value || parseFloat(form.discount_value) <= 0)) ||
              (form.promo_type === "percent" && parseFloat(form.discount_value) > 100) ||
              (form.end_date && form.start_date && form.end_date <= form.start_date)
            }
            onClick={() => saveMut.mutate()}
          >
            {saveMut.isPending ? "ກຳລັງບັນທຶກ..." : editing ? "ບັນທຶກ" : "ສ້າງ"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────
export default function PromotionsPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<PromoFilter>("all");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: statsData } = useQuery({
    queryKey: ["promo-stats"],
    queryFn: () => promotionApi.getStats().then((r) => r.data.data),
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["promotions", filter, page],
    queryFn: () => promotionApi.getAll({ filter, page, limit: 20 }).then((r) => r.data),
  });

  const toggleMut = useMutation({
    mutationFn: (id: number) => promotionApi.toggle(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["promotions"] });
      qc.invalidateQueries({ queryKey: ["promo-stats"] });
    },
    onError: () => toast.error("ເກີດຂໍ້ຜິດພາດ"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => promotionApi.remove(id),
    onSuccess: () => {
      toast.success("ລຶບສຳເລັດ");
      setDeleteId(null);
      qc.invalidateQueries({ queryKey: ["promotions"] });
      qc.invalidateQueries({ queryKey: ["promo-stats"] });
    },
    onError: () => toast.error("ເກີດຂໍ້ຜິດພາດ"),
  });

  const promotions: any[] = data?.data || [];
  const pagination = data?.pagination;

  const filterTabs: { id: PromoFilter; label: string }[] = [
    { id: "all",         label: "ທັງໝົດ" },
    { id: "active",      label: "Active" },
    { id: "manual",      label: "Manual" },
    { id: "expiry_auto", label: "🤖 Auto Expiry" },
    { id: "expired",     label: "ໝົດ" },
  ];

  const openCreate = () => { setEditing(null); setDialogOpen(true); };
  const openEdit   = (p: any) => { setEditing(p); setDialogOpen(true); };

  const now = new Date();
  const isExpired = (p: any) => new Date(p.end_date) < now;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Tag className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold">ໂປຣໂມຊັ່ນ</h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1" /> ສ້າງໂປຣ
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Active ຕອນນີ້",     val: statsData?.active,      cls: "text-green-600" },
          { label: "ໝົດໃນ 7 ມື້",       val: statsData?.ending_soon, cls: "text-orange-500" },
          { label: "Auto (Expiry)",      val: statsData?.expiry_auto, cls: "text-blue-600" },
          { label: "ໝົດ",               val: statsData?.expired,     cls: "text-gray-400" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-4 pb-3">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={`text-2xl font-bold ${s.cls}`}>{s.val ?? "—"}</p>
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

      {/* Filter tabs */}
      <div className="flex gap-1 border-b">
        {filterTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => { setFilter(t.id); setPage(1); }}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              filter === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-10 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ຊື່ໂປຣ</TableHead>
                    <TableHead>ປະເພດ</TableHead>
                    <TableHead className="text-right">ສ່ວນຫຼຸດ</TableHead>
                    <TableHead>ໄລຍະ</TableHead>
                    <TableHead className="text-right">ໃຊ້ແລ້ວ</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {promotions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-10">ບໍ່ພົບລາຍການ</TableCell>
                    </TableRow>
                  ) : promotions.map((p) => (
                    <TableRow key={p.promo_id} className={isExpired(p) ? "opacity-50" : ""}>
                      <TableCell>
                        <div className="font-medium text-sm">{p.promo_name}</div>
                        {p.promo_source === "expiry_auto" && (
                          <Badge variant="outline" className="text-xs mt-0.5">🤖 Auto Expiry</Badge>
                        )}
                        {p.apply_to !== "all" && (
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {p.apply_to === "product" ? `${p.items?.length || 0} ສິນຄ້າ` : `${p.items?.length || 0} ໝວດ`}
                          </div>
                        )}
                      </TableCell>
                      <TableCell><PromoTypeBadge type={p.promo_type} /></TableCell>
                      <TableCell className="text-right font-bold text-red-600 text-sm">
                        {p.promo_type === "percent"
                          ? `-${p.discount_value}%`
                          : p.promo_type === "fixed"
                          ? `-${formatNumber(p.discount_value)}`
                          : `ຊື້ ${p.buy_qty} ໄດ້ ${p.get_qty}`}
                      </TableCell>
                      <TableCell className="text-xs">
                        <div>{formatDate(p.start_date, "date")}</div>
                        <div className="text-muted-foreground">→ {formatDate(p.end_date, "date")}</div>
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        {p.usage_limit ? `${p.usage_count}/${p.usage_limit}` : p.usage_count}
                      </TableCell>
                      <TableCell>
                        {isExpired(p) ? (
                          <Badge variant="secondary" className="text-xs">ໝົດ</Badge>
                        ) : (
                          <Switch
                            checked={p.is_active}
                            onCheckedChange={() => toggleMut.mutate(p.promo_id)}
                            disabled={toggleMut.isPending}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(p)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => setDeleteId(p.promo_id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="px-4 py-3 border-t">
                  <Pagination
                    currentPage={page}
                    totalPages={pagination.totalPages}
                    totalItems={pagination.totalItems}
                    limit={pagination.limit}
                    onPageChange={(p) => setPage(p)}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <PromotionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        editing={editing}
      />

      <ConfirmDialog
        open={deleteId !== null}
        title="ລຶບໂປຣໂມຊັ່ນ?"
        description="ຂໍ້ມູນຈະຖືກລຶບຖາວອນ ບໍ່ສາມາດກູ້ຄືນໄດ້"
        confirmLabel="ລຶບ"
        loading={deleteMut.isPending}
        onConfirm={() => deleteId !== null && deleteMut.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
