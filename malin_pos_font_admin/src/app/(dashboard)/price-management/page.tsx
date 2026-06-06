"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Save, Plus, Trash2, DollarSign, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { pricingApi, productApi, branchApi } from "@/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatNumber, formatDate } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";

type Tab = "base" | "group" | "quantity" | "history";

// ─── Product search + list ────────────────────────────────
function ProductSearchBox({ onSelect, selectedId }: { onSelect: (p: any) => void; selectedId?: number }) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const dq = useDebounce(q, 300);

  const { data, isLoading } = useQuery({
    queryKey: ["product-list-pricing", dq, page],
    queryFn: () =>
      productApi.getAll({ search: dq || undefined, limit: 12, page }).then((r) => r.data),
  });

  const products: any[] = data?.data || [];
  const total: number = data?.pagination?.totalPages || 1;

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
          placeholder="ຄົ້ນຫາສິນຄ້າ..."
          className="pl-9"
        />
      </div>

      {/* Product grid */}
      {isLoading ? (
        <div className="py-6 text-center text-sm text-muted-foreground">ກຳລັງໂຫລດ...</div>
      ) : products.length === 0 ? (
        <div className="py-6 text-center text-sm text-muted-foreground">ບໍ່ພົບສິນຄ້າ</div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p: any) => {
            const isSelected = p.item_product_id === selectedId;
            return (
              <button
                key={p.item_product_id}
                onClick={() => onSelect(p)}
                className={`rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${
                  isSelected
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "hover:bg-muted border-border"
                }`}
              >
                <p className="font-medium leading-snug line-clamp-1">{p.item_name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{p.item_code || "—"}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {total > 1 && (
        <div className="flex items-center justify-end gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="text-xs px-2 py-1 rounded border disabled:opacity-40 hover:bg-muted"
          >← ກ່ອນ</button>
          <span className="text-xs text-muted-foreground">{page} / {total}</span>
          <button
            disabled={page >= total}
            onClick={() => setPage((p) => p + 1)}
            className="text-xs px-2 py-1 rounded border disabled:opacity-40 hover:bg-muted"
          >ຕໍ່ →</button>
        </div>
      )}
    </div>
  );
}

// ─── Error Banner ─────────────────────────────────────────
function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
      <AlertCircle className="h-4 w-4 shrink-0" />
      {message}
    </div>
  );
}

// ─── Base Price Editor ────────────────────────────────────
function BasePriceEditor({ productId }: { productId: number }) {
  const qc = useQueryClient();
  const [prices, setPrices] = useState<any[]>([]);
  const [dirty, setDirty] = useState(false);

  const { data: pricing, isError: pricingError } = useQuery({
    queryKey: ["pricing", productId],
    queryFn: () => pricingApi.getProductPricing(productId).then((r) => r.data.data),
  });

  const lastCost: number | null = pricing?.last_unit_cost ?? null;

  const { data: branches, isError: branchesError } = useQuery({
    queryKey: ["branches-all"],
    queryFn: () =>
      branchApi.getAll({ page: 1, limit: 99 }).then((r) => {
        const d = r.data.data;
        return Array.isArray(d) ? d : [];
      }),
  });

  useEffect(() => {
    if (pricing) {
      setPrices(pricing.base_prices || []);
      setDirty(false);
    }
  }, [pricing]);

  const saveMut = useMutation({
    mutationFn: () => pricingApi.saveBasePrices(productId, prices),
    onSuccess: () => {
      toast.success("ບັນທຶກລາຄາສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["pricing", productId] });
      setDirty(false);
    },
    onError: () => toast.error("ເກີດຂໍ້ຜິດພາດ"),
  });

  const updatePrice = (idx: number, field: string, val: string) => {
    setPrices((p) => p.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));
    setDirty(true);
  };

  const addRow = () => {
    const usedIds = new Set(prices.map((p) => String(p.branch_id)));
    const next = branches?.find((b: any) => !usedIds.has(String(b.branch_id)));
    if (branches?.length && !next) {
      toast.error("ທຸກສາຂາຖືກໃສ່ລາຄາແລ້ວ");
      return;
    }
    const branchId = next ? String(next.branch_id) : "";
    setPrices((p) => [...p, { branch_id: branchId, selling_price: "", discount_price: "0" }]);
    setDirty(true);
  };

  const handleSave = () => {
    const branchIds = prices.map((p) => String(p.branch_id)).filter(Boolean);
    if (branchIds.length !== new Set(branchIds).size) {
      toast.error("ມີສາຂາຊ້ຳກັນ — ກວດຄືນໃໝ່");
      return;
    }
    if (prices.some((p) => !p.branch_id || p.selling_price === "" || p.selling_price === undefined)) {
      toast.error("ກະລຸນາເລືອກສາຂາ ແລະ ໃສ່ລາຄາໃຫ້ຄົບ");
      return;
    }
    const hasInvalidDiscount = prices.some((p) => {
      const disc = parseFloat(p.discount_price || "0");
      const sell = parseFloat(p.selling_price || "0");
      return disc > 0 && disc <= sell;
    });
    if (hasInvalidDiscount) {
      toast.error("ລາຄາເຕັມ/ກ່ອນລົດ ຕ້ອງໃຫຍ່ກວ່າ ລາຄາຂາຍ");
      return;
    }
    if (lastCost !== null) {
      const belowCost = prices.some((p) => parseFloat(p.selling_price || "0") < lastCost);
      if (belowCost) {
        toast.warning(`ລາຄາຂາຍຕໍ່າກວ່າລາຄາຊື້ (${formatNumber(lastCost)} ກີບ) — ກວດຄືນກ່ອນບັນທຶກ`);
        return;
      }
    }
    saveMut.mutate();
  };

  return (
    <div className="space-y-3">
      {pricingError && <ErrorBanner message="ໂຫລດລາຄາລົ້ມເຫລວ — ກວດການເຊື່ອມຕໍ່" />}
      {branchesError && <ErrorBanner message="ໂຫລດຂໍ້ມູນສາຂາລົ້ມເຫລວ — ກວດການເຊື່ອມຕໍ່" />}

      {lastCost !== null && (
        <div className="flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700">
          <span className="font-medium">ລາຄາຊື້ຫຼ້າສຸດ:</span>
          <span className="font-bold">{formatNumber(lastCost)} ກີບ</span>
          <span className="text-xs text-blue-500 ml-1">(ລາຄາຂາຍຕ້ອງ ≥ ລາຄາຊື້)</span>
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ສາຂາ</TableHead>
            <TableHead className="text-right">ລາຄາຂາຍ (ກີບ)</TableHead>
            <TableHead className="text-right">ລາຄາເຕັມ/ກ່ອນລົດ (ກີບ)</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {prices.map((row: any, i) => (
            <TableRow key={i}>
              <TableCell>
                <Select
                  value={String(row.branch_id || "")}
                  onValueChange={(v) => updatePrice(i, "branch_id", v)}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="ເລືອກສາຂາ" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches?.map((b: any) => (
                      <SelectItem key={b.branch_id} value={String(b.branch_id)}>
                        {b.branch_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell>
                {(() => {
                  const sell = parseFloat(row.selling_price || "0");
                  const belowCost = lastCost !== null && sell > 0 && sell < lastCost;
                  return (
                    <div className="space-y-1">
                      <Input
                        type="number" min={0}
                        className={`text-right h-9 ${belowCost ? "border-orange-400 focus-visible:ring-orange-400" : ""}`}
                        value={row.selling_price}
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          updatePrice(i, "selling_price", (!e.target.value || v < 0) ? "" : e.target.value);
                        }}
                      />
                      {belowCost && (
                        <p className="text-xs text-orange-500">ຕໍ່າກວ່າລາຄາຊື້!</p>
                      )}
                    </div>
                  );
                })()}
              </TableCell>
              <TableCell>
                {(() => {
                  const disc = parseFloat(row.discount_price || "0");
                  const sell = parseFloat(row.selling_price || "0");
                  const invalid = disc > 0 && disc <= sell;
                  return (
                    <div className="space-y-1">
                      <Input
                        type="number" min={0}
                        className={`text-right h-9 ${invalid ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                        value={!row.discount_price || parseFloat(row.discount_price) === 0 ? "" : row.discount_price}
                        placeholder="ບໍ່ມີ"
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          updatePrice(i, "discount_price", (!e.target.value || v < 0) ? "0" : e.target.value);
                        }}
                      />
                      {invalid && (
                        <p className="text-xs text-red-500">ຕ້ອງໃຫຍ່ກວ່າລາຄາຂາຍ</p>
                      )}
                    </div>
                  );
                })()}
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost" size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-red-500"
                  onClick={() => {
                    setPrices((p) => p.filter((_, idx) => idx !== i));
                    setDirty(true);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {prices.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-muted-foreground py-6 text-sm">
                ຍັງບໍ່ມີລາຄາ — ກົດ "ເພີ່ມສາຂາ" ເພື່ອຕັ້ງລາຄາ
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={addRow}>
          <Plus className="h-4 w-4 mr-1" /> ເພີ່ມສາຂາ
        </Button>
        <Button size="sm" disabled={!dirty || saveMut.isPending} onClick={handleSave}>
          <Save className="h-4 w-4 mr-1" />
          {saveMut.isPending ? "ກຳລັງບັນທຶກ..." : "ບັນທຶກ"}
        </Button>
      </div>
    </div>
  );
}

// ─── Group Price Editor ───────────────────────────────────
function GroupPriceEditor({ productId }: { productId: number }) {
  const qc = useQueryClient();
  const [rowPrices, setRowPrices] = useState<Record<number, string>>({});
  const [dirty, setDirty] = useState(false);

  const { data: groups } = useQuery({
    queryKey: ["customer-groups"],
    queryFn: () => pricingApi.getCustomerGroups().then((r) => r.data.data),
  });

  const { data: pricing } = useQuery({
    queryKey: ["pricing-group", productId],
    queryFn: () => pricingApi.getProductPricing(productId).then((r) => r.data.data),
  });

  const lastCost: number | null = pricing?.last_unit_cost ?? null;

  useEffect(() => {
    if (pricing) {
      const map: Record<number, string> = {};
      for (const gp of pricing.group_prices || []) {
        map[gp.group_id] = String(gp.selling_price);
      }
      setRowPrices(map);
      setDirty(false);
    }
  }, [pricing]);

  const saveMut = useMutation({
    mutationFn: () => {
      const prices = Object.entries(rowPrices)
        .filter(([, v]) => v && parseFloat(v) > 0)
        .map(([group_id, selling_price]) => ({
          group_id: parseInt(group_id),
          selling_price: parseFloat(selling_price),
        }));
      return pricingApi.saveGroupPrices(productId, prices);
    },
    onSuccess: () => {
      toast.success("ບັນທຶກລາຄາກຸ່ມສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["pricing-group", productId] });
      setDirty(false);
    },
    onError: () => toast.error("ເກີດຂໍ້ຜິດພາດ"),
  });

  return (
    <div className="space-y-3">
      {lastCost !== null && (
        <div className="flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700">
          <span className="font-medium">ລາຄາຊື້ຫຼ້າສຸດ:</span>
          <span className="font-bold">{formatNumber(lastCost)} ກີບ</span>
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ກຸ່ມລູກຄ້າ</TableHead>
            <TableHead>ສ່ວນຫຼຸດ %</TableHead>
            <TableHead className="text-right">ລາຄາພິເສດ (ກີບ)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups?.map((g: any) => {
            const val = rowPrices[g.group_id] || "";
            const sell = parseFloat(val || "0");
            const belowCost = lastCost !== null && sell > 0 && sell < lastCost;
            return (
            <TableRow key={g.group_id}>
              <TableCell>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: g.group_color }} />
                  <span className="font-medium text-sm">{g.group_name}</span>
                </span>
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">{g.discount_percent}%</TableCell>
              <TableCell>
                <div className="space-y-1">
                  <Input
                    type="number" min={0}
                    className={`text-right h-9 ${belowCost ? "border-orange-400 focus-visible:ring-orange-400" : ""}`}
                    placeholder="ໃຊ້ລາຄາ base ຖ້າຫວ່າງ"
                    value={val}
                    onWheel={(e) => e.currentTarget.blur()}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      setRowPrices((p) => ({ ...p, [g.group_id]: (!e.target.value || v < 0) ? "" : e.target.value }));
                      setDirty(true);
                    }}
                  />
                  {belowCost && <p className="text-xs text-orange-500">ຕໍ່າກວ່າລາຄາຊື້!</p>}
                </div>
              </TableCell>
            </TableRow>
            );
          })}
          {!groups?.length && (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-muted-foreground py-6 text-sm">
                ກຳລັງໂຫລດ...
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <Button size="sm" disabled={!dirty || saveMut.isPending} onClick={() => saveMut.mutate()}>
        <Save className="h-4 w-4 mr-1" />
        {saveMut.isPending ? "ກຳລັງບັນທຶກ..." : "ບັນທຶກລາຄາກຸ່ມ"}
      </Button>
    </div>
  );
}

// ─── Quantity Price Editor ────────────────────────────────
function QuantityPriceEditor({ productId }: { productId: number }) {
  const qc = useQueryClient();
  const [rows, setRows] = useState<any[]>([]);
  const [dirty, setDirty] = useState(false);

  const { data: pricing } = useQuery({
    queryKey: ["pricing-qty", productId],
    queryFn: () => pricingApi.getProductPricing(productId).then((r) => r.data.data),
  });

  const lastCost: number | null = pricing?.last_unit_cost ?? null;

  useEffect(() => {
    if (pricing) {
      setRows(pricing.quantity_prices || []);
      setDirty(false);
    }
  }, [pricing]);

  const saveMut = useMutation({
    mutationFn: () => pricingApi.saveQuantityPrices(productId, rows),
    onSuccess: () => {
      toast.success("ບັນທຶກສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["pricing-qty", productId] });
      setDirty(false);
    },
    onError: () => toast.error("ເກີດຂໍ້ຜິດພາດ"),
  });

  const update = (idx: number, field: string, val: string) => {
    setRows((r) => r.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));
    setDirty(true);
  };

  const addRow = () => {
    setRows((r) => [...r, { min_qty: "", max_qty: "", selling_price: "" }]);
    setDirty(true);
  };

  const removeRow = (idx: number) => {
    setRows((r) => r.filter((_, i) => i !== idx));
    setDirty(true);
  };

  return (
    <div className="space-y-3">
      {lastCost !== null && (
        <div className="flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700">
          <span className="font-medium">ລາຄາຊື້ຫຼ້າສຸດ:</span>
          <span className="font-bold">{formatNumber(lastCost)} ກີບ</span>
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ຈຳນວນຕ່ຳສຸດ</TableHead>
            <TableHead>ຈຳນວນສູງສຸດ</TableHead>
            <TableHead className="text-right">ລາຄາ/ໜ່ວຍ (ກີບ)</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, i) => {
            const sell = parseFloat(row.selling_price || "0");
            const belowCost = lastCost !== null && sell > 0 && sell < lastCost;
            return (
            <TableRow key={i}>
              <TableCell>
                <Input type="number" min={0} className="h-9" value={row.min_qty}
                  onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => { const v = parseFloat(e.target.value); update(i, "min_qty", (!e.target.value || v < 0) ? "" : e.target.value); }} />
              </TableCell>
              <TableCell>
                <Input type="number" min={0} className="h-9" placeholder="ບໍ່ຈຳກັດ" value={row.max_qty || ""}
                  onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => { const v = parseFloat(e.target.value); update(i, "max_qty", (!e.target.value || v < 0) ? "" : e.target.value); }} />
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <Input type="number" min={0} className={`text-right h-9 ${belowCost ? "border-orange-400 focus-visible:ring-orange-400" : ""}`} value={row.selling_price}
                    onWheel={(e) => e.currentTarget.blur()}
                    onChange={(e) => { const v = parseFloat(e.target.value); update(i, "selling_price", (!e.target.value || v < 0) ? "" : e.target.value); }} />
                  {belowCost && <p className="text-xs text-orange-500">ຕໍ່າກວ່າລາຄາຊື້!</p>}
                </div>
              </TableCell>
              <TableCell>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeRow(i)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
            );
          })}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground py-6 text-sm">
                ຍັງບໍ່ມີ Quantity Break — ກົດ "ເພີ່ມ Rule"
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={addRow}>
          <Plus className="h-4 w-4 mr-1" /> ເພີ່ມ Rule
        </Button>
        <Button size="sm" disabled={!dirty || saveMut.isPending} onClick={() => saveMut.mutate()}>
          <Save className="h-4 w-4 mr-1" />
          {saveMut.isPending ? "ກຳລັງບັນທຶກ..." : "ບັນທຶກ"}
        </Button>
      </div>
    </div>
  );
}

// ─── Price History ────────────────────────────────────────
function PriceHistoryTable({ productId }: { productId: number }) {
  const { data: pricing } = useQuery({
    queryKey: ["pricing-history", productId],
    queryFn: () => pricingApi.getProductPricing(productId).then((r) => r.data.data),
  });

  const history: any[] = pricing?.history?.data || [];

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ວັນທີ</TableHead>
          <TableHead>ປະເພດ</TableHead>
          <TableHead className="text-right">ລາຄາເກົ່າ</TableHead>
          <TableHead className="text-right">ລາຄາໃໝ່</TableHead>
          <TableHead>ເຫດຜົນ</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {history.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground py-6 text-sm">
              ຍັງບໍ່ມີປະຫວັດ
            </TableCell>
          </TableRow>
        ) : (
          history.map((h: any) => (
            <TableRow key={h.history_id}>
              <TableCell className="text-xs">{formatDate(h.changed_at, "datetime")}</TableCell>
              <TableCell>
                <Badge variant="outline" className="text-xs">{h.price_type}</Badge>
              </TableCell>
              <TableCell className="text-right text-red-500 text-sm">{formatNumber(h.old_price)}</TableCell>
              <TableCell className="text-right text-green-600 font-semibold text-sm">{formatNumber(h.new_price)}</TableCell>
              <TableCell className="text-xs text-muted-foreground">{h.change_reason}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}

// ─── Main Page ────────────────────────────────────────────
export default function PriceManagementPage() {
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<Tab>("base");

  const tabs: { id: Tab; label: string }[] = [
    { id: "base",     label: "ລາຄາ Base / ສາຂາ" },
    { id: "group",    label: "ລາຄາ Customer Group" },
    { id: "quantity", label: "Quantity Break" },
    { id: "history",  label: "ປະຫວັດລາຄາ" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <DollarSign className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-semibold">ຈັດການລາຄາ</h1>
      </div>

      <Card>
        <CardContent className="pt-4">
          <p className="text-sm font-medium mb-2">ເລືອກສິນຄ້າ</p>
          <ProductSearchBox
            onSelect={(p) => { setSelectedProduct(p); setActiveTab("base"); }}
            selectedId={selectedProduct?.item_product_id}
          />
          {selectedProduct && (
            <div className="mt-3 flex items-center gap-3 rounded-md bg-muted px-4 py-2.5">
              <span className="font-medium text-sm">{selectedProduct.item_name}</span>
              <span className="text-xs text-muted-foreground">{selectedProduct.item_code}</span>
              <Badge variant="secondary" className="ml-auto">
                {selectedProduct.packType?.item_pack_type_name}
              </Badge>
              <button
                onClick={() => setSelectedProduct(null)}
                className="text-muted-foreground hover:text-foreground text-xs"
              >
                ×
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedProduct && (
        <Card>
          <div className="border-b px-4">
            <nav className="flex gap-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === t.id
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>

          <CardContent className="pt-5">
            {activeTab === "base"     && <BasePriceEditor     productId={selectedProduct.item_product_id} />}
            {activeTab === "group"    && <GroupPriceEditor    productId={selectedProduct.item_product_id} />}
            {activeTab === "quantity" && <QuantityPriceEditor productId={selectedProduct.item_product_id} />}
            {activeTab === "history"  && <PriceHistoryTable   productId={selectedProduct.item_product_id} />}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
