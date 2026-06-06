"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Trash2, Loader2, Package, ArrowLeft, Calculator } from "lucide-react";
import { toast } from "sonner";
import { purchaseApi, productApi, supplierApi, warehouseApi, packTypeApi } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";
import type { Purchase, PurchaseDetailInput } from "@/types/purchase";

interface ItemRow extends PurchaseDetailInput {
  _key: string;
  product_name?: string;
  pack_type_name?: string;
}

interface PurchaseFormProps {
  initialData?: Purchase;
  mode: "create" | "edit";
  defaultProductIds?: number[];
  defaultWarehouseId?: number;
}

export function PurchaseForm({ initialData, mode, defaultProductIds, defaultWarehouseId }: PurchaseFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit";
  const [prePopulated, setPrePopulated] = useState(false);

  // Header state
  const [supplierId, setSupplierId] = useState<number | null>(initialData?.supplier_id ?? null);
  const [warehouseId, setWarehouseId] = useState<number | null>(initialData?.warehouse_id ?? defaultWarehouseId ?? null);
  const [branchId, setBranchId] = useState<number | null>(initialData?.branch_id ?? null);
  const [orderDate, setOrderDate] = useState(
    initialData?.order_date?.slice(0, 10) ?? new Date().toISOString().slice(0, 10)
  );
  const [expectedDate, setExpectedDate] = useState(initialData?.expected_date?.slice(0, 10) ?? "");
  const [notes, setNotes] = useState(initialData?.notes ?? "");
  const [terms, setTerms] = useState(initialData?.terms ?? "");
  const [vatPercent, setVatPercent] = useState(initialData?.vat_percent ?? 0);
  const [discountAmount, setDiscountAmount] = useState(initialData?.discount_amount ?? 0);

  // Items
  const [items, setItems] = useState<ItemRow[]>(() => {
    if (initialData?.details) {
      return initialData.details.map((d) => ({
        _key: Math.random().toString(36).slice(2),
        item_product_id: d.item_product_id,
        item_pack_type_id: d.item_pack_type_id,
        quantity_ordered: d.quantity_ordered,
        unit_cost: d.unit_cost,
        discount_amount: d.discount_amount,
        expiry_date: d.expiry_date ?? undefined,
        production_date: d.production_date ?? undefined,
        batch_number: d.batch_number ?? undefined,
        notes: d.notes ?? undefined,
        product_name: d.product?.item_product_name,
        pack_type_name: d.packType?.item_pack_type_name ?? d.packType?.pack_type_name,
      }));
    }
    return [];
  });

  // New item row state
  const [newItem, setNewItem] = useState({
    item_product_id: "",
    item_pack_type_id: "",
    quantity_ordered: "",
    unit_cost: "",
    discount_amount: "0",
    expiry_date: "",
  });

  // Remote data
  const { data: products } = useQuery({
    queryKey: ["products-all"],
    queryFn: () => productApi.getAll({ limit: 999 }).then((r) => r.data.data ?? []),
  });
  const { data: suppliers } = useQuery({
    queryKey: ["suppliers-all"],
    queryFn: () => supplierApi.getAll({ limit: 999 }).then((r) => r.data.data ?? []),
  });
  // Purchase orders receive stock into main warehouses only.
  const { data: warehouses } = useQuery({
    queryKey: ["warehouses-main"],
    queryFn: () => warehouseApi.getByLevel("main").then((r) => r.data.data ?? []),
  });
  const { data: packTypes } = useQuery({
    queryKey: ["pack-types-all"],
    queryFn: () => packTypeApi.getAll().then((r) => r.data.data ?? []),
  });

  // Pre-populate items from defaultProductIds (coming from low-stock page)
  useEffect(() => {
    if (prePopulated || !defaultProductIds?.length || !products?.length || !packTypes?.length) return;
    const preItems: ItemRow[] = defaultProductIds
      .map((pid) => {
        const product = products.find((p: any) => p.item_product_id === pid);
        if (!product) return null;
        const packType = packTypes.find((pt: any) => pt.item_pack_type_id === product.item_pack_type_id);
        return {
          _key: Math.random().toString(36).slice(2),
          item_product_id: pid,
          item_pack_type_id: product.item_pack_type_id ?? packTypes[0]?.item_pack_type_id,
          quantity_ordered: 1,
          unit_cost: 0,
          discount_amount: 0,
          product_name: product.item_name,
          pack_type_name: packType?.item_pack_type_name ?? packType?.pack_type_name,
        } as ItemRow;
      })
      .filter(Boolean) as ItemRow[];
    if (preItems.length > 0) {
      setItems(preItems);
      setPrePopulated(true);
    }
  }, [defaultProductIds, products, packTypes, prePopulated]);

  // Totals
  const subTotal = items.reduce((s, i) => {
    const line = i.quantity_ordered * i.unit_cost - (i.discount_amount ?? 0);
    return s + Math.max(0, line);
  }, 0);
  const afterDiscount = Math.max(0, subTotal - (discountAmount ?? 0));
  const vatAmount = afterDiscount * (vatPercent / 100);
  const grandTotal = afterDiscount + vatAmount;

  const handleAddItem = () => {
    const qty  = parseFloat(newItem.quantity_ordered);
    const cost = parseFloat(newItem.unit_cost);
    if (!newItem.item_product_id || !newItem.item_pack_type_id) {
      toast.error("ກະລຸນາເລືອກສິນຄ້າ ແລະ ຫນ່ວຍ");
      return;
    }
    if (!newItem.quantity_ordered || qty <= 0) {
      toast.error("ຈຳນວນຕ້ອງ > 0");
      return;
    }
    if (!newItem.unit_cost || cost <= 0) {
      toast.error("ລາຄາ/ໜ່ວຍຕ້ອງ > 0");
      return;
    }
    const product = products?.find((p: any) => p.item_product_id === parseInt(newItem.item_product_id));
    const packType = packTypes?.find((p: any) => p.item_pack_type_id === parseInt(newItem.item_pack_type_id));
    setItems((prev) => [
      ...prev,
      {
        _key: Math.random().toString(36).slice(2),
        item_product_id: parseInt(newItem.item_product_id),
        item_pack_type_id: parseInt(newItem.item_pack_type_id),
        quantity_ordered: parseFloat(newItem.quantity_ordered),
        unit_cost: parseFloat(newItem.unit_cost),
        discount_amount: parseFloat(newItem.discount_amount || "0"),
        expiry_date: newItem.expiry_date || undefined,
        product_name: product?.item_product_name ?? product?.item_name,
        pack_type_name: packType?.item_pack_type_name,
      },
    ]);
    setNewItem({ item_product_id: "", item_pack_type_id: "", quantity_ordered: "", unit_cost: "", discount_amount: "0", expiry_date: "" });
  };

  const handleRemoveItem = (key: string) => {
    setItems((prev) => prev.filter((i) => i._key !== key));
  };

  const handleUpdateItem = (key: string, field: string, value: string) => {
    setItems((prev) =>
      prev.map((i) => {
        if (i._key !== key) return i;
        const num = parseFloat(value);
        return { ...i, [field]: isNaN(num) ? 0 : Math.max(0, num) };
      })
    );
  };

  const buildPayload = () => ({
    supplier_id: supplierId,
    warehouse_id: warehouseId,
    branch_id: branchId,
    order_date: orderDate,
    expected_date: expectedDate || null,
    discount_amount: discountAmount,
    vat_percent: vatPercent,
    notes: notes || null,
    terms: terms || null,
    items: items.map(({ _key, product_name, pack_type_name, ...i }) => i),
  });

  const createMutation = useMutation({
    mutationFn: () => purchaseApi.create(buildPayload()),
    onSuccess: (res) => {
      toast.success("ສ້າງໃບສັ່ງຊື້ (Draft) ສຳເລັດ");
      router.push(`/purchases/${res.data.data?.purchase_id}`);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ສ້າງລົ້ມເຫລວ"),
  });

  const updateMutation = useMutation({
    mutationFn: () => purchaseApi.update(initialData!.purchase_id, buildPayload()),
    onSuccess: () => {
      toast.success("ແກ້ໄຂໃບສັ່ງຊື້ສຳເລັດ");
      router.push(`/purchases/${initialData!.purchase_id}`);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ແກ້ໄຂລົ້ມເຫລວ"),
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = () => {
    if (items.length === 0) {
      toast.error("ຕ້ອງມີສິນຄ້າຢ່າງໜ້ອຍ 1 ລາຍການ");
      return;
    }
    if (isEdit) updateMutation.mutate();
    else createMutation.mutate();
  };

  // Fill unit cost from supplier last price
  const handleFillPrice = useCallback(async (productId: string) => {
    if (!supplierId || !productId) return;
    try {
      const res = await purchaseApi.getSupplierPrice(supplierId, parseInt(productId));
      const price = res.data?.data?.unit_cost;
      if (price) {
        setNewItem((prev) => ({ ...prev, unit_cost: String(price) }));
      }
    } catch {
      // silent
    }
  }, [supplierId]);

  return (
    <div className="space-y-5">
      {/* Back button */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-semibold">
          {isEdit ? `ແກ້ໄຂ: ${initialData?.po_number}` : "ສ້າງໃບສັ່ງຊື້ໃໝ່"}
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left: items */}
        <div className="lg:col-span-2 space-y-4">
          {/* Add item row */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">ເພີ່ມລາຍການສິນຄ້າ</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-12 md:col-span-4">
                  <Label className="text-xs">ສິນຄ້າ *</Label>
                  <Select
                    value={newItem.item_product_id}
                    onValueChange={(v) => {
                      setNewItem((p) => ({ ...p, item_product_id: v }));
                      handleFillPrice(v);
                    }}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="ເລືອກ..." />
                    </SelectTrigger>
                    <SelectContent>
                      {(products ?? []).map((p: any) => (
                        <SelectItem key={p.item_product_id} value={String(p.item_product_id)}>
                          {p.item_product_name ?? p.item_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-6 md:col-span-2">
                  <Label className="text-xs">ຫນ່ວຍ *</Label>
                  <Select
                    value={newItem.item_pack_type_id}
                    onValueChange={(v) => setNewItem((p) => ({ ...p, item_pack_type_id: v }))}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="ຫນ່ວຍ" />
                    </SelectTrigger>
                    <SelectContent>
                      {(packTypes ?? []).map((t: any) => (
                        <SelectItem key={t.item_pack_type_id} value={String(t.item_pack_type_id)}>
                          {t.item_pack_type_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-6 md:col-span-2">
                  <Label className="text-xs">ຈຳນວນ *</Label>
                  <Input
                    type="number" min={0} step="any" placeholder="0"
                    className="h-9"
                    value={newItem.quantity_ordered}
                    onWheel={(e) => e.currentTarget.blur()}
                    onChange={(e) => setNewItem((p) => ({ ...p, quantity_ordered: e.target.value }))}
                  />
                </div>
                <div className="col-span-6 md:col-span-2">
                  <Label className="text-xs">ລາຄາ/ໜ່ວຍ *</Label>
                  <Input
                    type="number" min={0} step="any" placeholder="0"
                    className="h-9"
                    value={newItem.unit_cost}
                    onWheel={(e) => e.currentTarget.blur()}
                    onChange={(e) => setNewItem((p) => ({ ...p, unit_cost: e.target.value }))}
                  />
                </div>
                <div className="col-span-6 md:col-span-1">
                  <Label className="text-xs">ສ່ວນຫລຸດ</Label>
                  <Input
                    type="number" min={0} step="any" placeholder="0"
                    className="h-9"
                    value={newItem.discount_amount}
                    onWheel={(e) => e.currentTarget.blur()}
                    onChange={(e) => setNewItem((p) => ({ ...p, discount_amount: e.target.value }))}
                  />
                </div>
                <div className="col-span-12 md:col-span-1 flex items-end">
                  <Button
                    type="button" size="sm" className="h-9 w-full"
                    onClick={handleAddItem}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Items table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Package className="h-4 w-4" />
                ລາຍການ ({items.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {items.length === 0 ? (
                <div className="flex flex-col items-center py-10 text-muted-foreground">
                  <Package className="h-10 w-10 opacity-30" />
                  <p className="mt-2 text-sm">ຍັງບໍ່ມີລາຍການ</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-xs text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 text-left">#</th>
                        <th className="px-3 py-2 text-left">ສິນຄ້າ</th>
                        <th className="px-3 py-2 text-left">ຫນ່ວຍ</th>
                        <th className="px-3 py-2 text-right">ຈຳນວນ</th>
                        <th className="px-3 py-2 text-right">ລາຄາ</th>
                        <th className="px-3 py-2 text-right">ສ່ວນຫລຸດ</th>
                        <th className="px-3 py-2 text-right">ລວມ</th>
                        <th className="px-3 py-2"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, idx) => {
                        const line = Math.max(0, item.quantity_ordered * item.unit_cost - (item.discount_amount ?? 0));
                        return (
                          <tr key={item._key} className="border-t">
                            <td className="px-3 py-2 text-muted-foreground text-xs">{idx + 1}</td>
                            <td className="px-3 py-2 font-medium">
                              {item.product_name ?? `ID:${item.item_product_id}`}
                            </td>
                            <td className="px-3 py-2 text-muted-foreground text-xs">
                              {item.pack_type_name ?? `PT:${item.item_pack_type_id}`}
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number" min={0} step="any"
                                className="h-8 w-20 text-right text-sm"
                                value={item.quantity_ordered}
                                onWheel={(e) => e.currentTarget.blur()}
                                onChange={(e) => handleUpdateItem(item._key, "quantity_ordered", e.target.value)}
                              />
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number" min={0} step="any"
                                className="h-8 w-28 text-right text-sm"
                                value={item.unit_cost}
                                onWheel={(e) => e.currentTarget.blur()}
                                onChange={(e) => handleUpdateItem(item._key, "unit_cost", e.target.value)}
                              />
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number" min={0} step="any"
                                className="h-8 w-24 text-right text-sm"
                                value={item.discount_amount ?? 0}
                                onWheel={(e) => e.currentTarget.blur()}
                                onChange={(e) => handleUpdateItem(item._key, "discount_amount", e.target.value)}
                              />
                            </td>
                            <td className="px-3 py-2 text-right font-medium text-sm">
                              {formatCurrency(line)}
                            </td>
                            <td className="px-3 py-2">
                              <Button
                                variant="ghost" size="icon" className="h-7 w-7 text-red-500"
                                onClick={() => handleRemoveItem(item._key)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: header info + totals */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">ຂໍ້ມູນໃບສັ່ງຊື້</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs">ຜູ້ສະໜອງ</Label>
                <Select value={supplierId ? String(supplierId) : "none"} onValueChange={(v) => setSupplierId(v && v !== "none" ? parseInt(v) : null)}>
                  <SelectTrigger className="h-9 mt-1">
                    <SelectValue placeholder="ເລືອກຜູ້ສະໜອງ" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">— ບໍ່ລະບຸ —</SelectItem>
                    {(suppliers ?? []).map((s: any) => (
                      <SelectItem key={s.supplier_id} value={String(s.supplier_id)}>
                        {s.supplier_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">ຄັງສິນຄ້າ</Label>
                <Select value={warehouseId ? String(warehouseId) : "none"} onValueChange={(v) => setWarehouseId(v && v !== "none" ? parseInt(v) : null)}>
                  <SelectTrigger className="h-9 mt-1">
                    <SelectValue placeholder="ເລືອກຄັງ" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">— ບໍ່ລະບຸ —</SelectItem>
                    {(warehouses ?? []).map((w: any) => (
                      <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>
                        {w.warehouse_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">ວັນທີສັ່ງ</Label>
                  <Input type="date" className="h-9 mt-1" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} />
                </div>
                <div>
                  <Label className="text-xs">ວັນທີຄາດ</Label>
                  <Input type="date" className="h-9 mt-1" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} />
                </div>
              </div>

              <div>
                <Label className="text-xs">ໝາຍເຫດ</Label>
                <Textarea
                  className="mt-1 h-16 resize-none text-sm"
                  placeholder="ໝາຍເຫດ..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                ສະຫຼຸບ
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">ລວມກ່ອນຫັກ</span>
                <span>{formatCurrency(subTotal)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground flex-1">ສ່ວນຫລຸດ</span>
                <Input
                  type="number" min={0} step="any"
                  className="h-7 w-28 text-right text-sm"
                  value={discountAmount}
                  onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground flex-1">VAT %</span>
                <Input
                  type="number" min={0} max={100} step="any"
                  className="h-7 w-20 text-right text-sm"
                  value={vatPercent}
                  onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => setVatPercent(parseFloat(e.target.value) || 0)}
                />
              </div>
              {vatAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">VAT</span>
                  <span>{formatCurrency(vatAmount)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold text-base">
                <span>ລວມທັງໝົດ</span>
                <span className="text-primary">{formatCurrency(grandTotal)}</span>
              </div>

              <Button
                size="lg" className="w-full mt-2"
                onClick={handleSubmit}
                disabled={isPending || items.length === 0}
              >
                {isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {isEdit ? "ບັນທຶກການແກ້ໄຂ" : "ສ້າງໃບສັ່ງຊື້ (Draft)"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
