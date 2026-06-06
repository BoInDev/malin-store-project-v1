"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageGuard } from "@/components/Permission/PageGuard";
import { Can } from "@/components/Permission/Can";
import {
  ScanBarcode,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  ShoppingBag,
  Loader2,
  Search,
  X,
  Check,
  Printer,
  AlertTriangle,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { productApi, saleApi, cashFloatApi, pdfApi, settingsApi, membershipApi } from "@/api";
import { useAuthStore } from "@/store/auth.store";
import { CustomerSearch } from "@/components/pos/CustomerSearch";
import { QuickRegisterModal } from "@/components/pos/QuickRegisterModal";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";

interface CartItem {
  item_product_id: number;
  item_name: string;
  item_code?: string;
  quantity: number;
  unit_price: number;
  discount_amount: number;
  vat_rate: number;
}

export default function POSPage() {
  const barcodeRef = useRef<HTMLInputElement>(null);
  const [barcode, setBarcode] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const debouncedSearch = useDebounce(productSearch, 300);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const customerId = selectedCustomer?.customer_id ?? null;
  const [quickRegisterValue, setQuickRegisterValue] = useState("");
  const [quickRegisterOpen, setQuickRegisterOpen] = useState(false);
  const [redeemPoints, setRedeemPoints] = useState(0);
  const [usePoints, setUsePoints] = useState(false);
  const [billDiscount, setBillDiscount] = useState(0);
  const [cashReceive, setCashReceive] = useState(0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [successResult, setSuccessResult] = useState<any>(null);
  const customerDisplayChannel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    customerDisplayChannel.current = new BroadcastChannel("malin-pos-display");
    return () => customerDisplayChannel.current?.close();
  }, []);

  // ── Current Cash Float ─────────────────────────────────────
  const { data: currentFloat } = useQuery({
    queryKey: ["cash-float-current"],
    queryFn: () => cashFloatApi.getCurrent().then((r) => r.data?.data),
    refetchInterval: 60_000,
  });



  const user = useAuthStore((s) => s.user);
  const warehouseName = (user as any)?.warehouse?.warehouse_name || null;
  const warehouseLevel = (user as any)?.warehouse?.warehouse_level || null;
  const warehouseLevelLabel: Record<string, string> = {
    main: "ຄັງໃຫຍ່",
    branch: "ສາຂາ",
    shop: "ໜ້າຮ້ານ",
  };

  const { data: vatSettings } = useQuery({
    queryKey: ["settings"],
    queryFn: () => settingsApi.get().then((r) => r.data.data),
  });

  const { data: memberSettings } = useQuery({
    queryKey: ["membership-settings"],
    queryFn: () => membershipApi.getSettings().then((r) => r.data.data),
  });

  const { data: searchResults } = useQuery({
    queryKey: ["product-search-pos", debouncedSearch],
    queryFn: () =>
      productApi.getAll({ search: debouncedSearch, limit: 12 }).then((r) => r.data.data),
    enabled: debouncedSearch.length > 0,
  });


  useEffect(() => {
    barcodeRef.current?.focus();
  }, []);

  // ── Totals ─────────────────────────────────────────────────
  const vatEnabled   = vatSettings?.vat_enabled   === 1;
  const vatInclusive = vatSettings?.vat_inclusive  === 1;

  const subTotal = cart.reduce(
    (sum, i) => sum + i.quantity * i.unit_price - i.discount_amount,
    0
  );
  const vatAmount = vatEnabled && !vatInclusive
    ? cart.reduce((sum, i) => {
        const lineTotal = i.quantity * i.unit_price - i.discount_amount;
        return sum + lineTotal * ((i.vat_rate || 0) / 100);
      }, 0)
    : 0;
  const redeemDiscount = usePoints && redeemPoints > 0 && memberSettings
    ? Math.floor(redeemPoints / memberSettings.redeem_per) * memberSettings.redeem_value
    : 0;
  const grandTotal = Math.max(0, subTotal + vatAmount - billDiscount - redeemDiscount);

  // ສົດ = cashReceive (ຍອດຈິງທີ່ຮັບ), ໂອນ = ສ່ວນທີ່ເຫຼືອ
  const effectiveTransfer = Math.max(0, grandTotal - Math.min(cashReceive, grandTotal));
  const paymentTypeId     = cashReceive <= 0 ? 2 : effectiveTransfer <= 0 ? 1 : 4;
  const change            = Math.max(0, cashReceive - grandTotal);

  // ── Broadcast cart to customer display ────────────────────
  useEffect(() => {
    customerDisplayChannel.current?.postMessage({
      type: "cart_update",
      cart,
      subTotal,
      billDiscount,
      vatAmount,
      grandTotal,
      storeName: "Malin Store",
    });
  }, [cart, subTotal, billDiscount, vatAmount, grandTotal]);

  // ── Barcode scan ───────────────────────────────────────────
  const handleBarcodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcode.trim()) return;
    try {
      const res = await productApi.getByBarcode(barcode);
      addToCart(res.data.data);
      setBarcode("");
      barcodeRef.current?.focus();
    } catch {
      toast.error("ບໍ່ພົບສິນຄ້າ");
      setBarcode("");
    }
  };

  const addToCart = (product: any) => {
    const price =
      parseFloat(product.salePrices?.[0]?.selling_price) ||
      parseFloat(product.selling_price) ||
      0;
    const vatRate = parseFloat(product.vatType?.vat_rate ?? product.vat_rate ?? 0);
    const existing = cart.find((i) => i.item_product_id === product.item_product_id);
    if (existing) {
      setCart((c) =>
        c.map((i) =>
          i.item_product_id === product.item_product_id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      );
    } else {
      setCart((c) => [
        ...c,
        {
          item_product_id: product.item_product_id,
          item_name: product.item_name,
          item_code: product.item_code,
          quantity: 1,
          unit_price: price,
          discount_amount: 0,
          vat_rate: vatRate,
        },
      ]);
    }
    toast.success(`ເພີ່ມ ${product.item_name}`);
    setProductSearch("");
  };

  const updateQty = (id: number, delta: number) => {
    setCart((c) =>
      c
        .map((i) =>
          i.item_product_id === id
            ? { ...i, quantity: Math.max(1, i.quantity + delta) }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const removeItem = (id: number) =>
    setCart((c) => c.filter((i) => i.item_product_id !== id));

  const clearCart = () => {
    setCart([]);
    setSelectedCustomer(null);
    setBillDiscount(0);
    setUsePoints(false);
    setRedeemPoints(0);
    setCashReceive(0);
  };

  // ── Submit ─────────────────────────────────────────────────
  const submitMutation = useMutation({
    mutationFn: () =>
      saleApi.create({
        customer_id: customerId || null,
        items: cart.map((i) => ({
          item_product_id: i.item_product_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
          discount_amount: i.discount_amount,
        })),
        bill_discount_price: billDiscount,
        redeem_points: usePoints ? redeemPoints : 0,
        cash_receive: cashReceive,
        transfer_amount: effectiveTransfer,
        transfer_reference: null,
        credit_card: 0,
        payment_type_id: paymentTypeId,
        float_id: currentFloat?.float_id || null,
        bank_name: null,
      }),
    onSuccess: (res) => {
      const data = res.data.data;
      if (data?.sale && !data.sale.grand_total_price) {
        data.sale.grand_total_price = grandTotal;
      }
      customerDisplayChannel.current?.postMessage({
        type: "sale_complete",
        billNumber: data?.sale?.sale_bill_number,
        grandTotal: data?.sale?.grand_total_price || grandTotal,
        change,
      });
      setSuccessResult(data);
      clearCart();
      setCheckoutOpen(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກການຂາຍລົ້ມເຫລວ"),
  });

  const handlePrintReceipt = (saleId: number) =>
    pdfApi.openPdf(pdfApi.saleReceipt(saleId));


  return (
    <PageGuard page="/sales/pos" action="view">
      <div className="space-y-4">
        <PageHeader title="POS / ຂາຍສິນຄ້າ" description="ຂາຍສິນຄ້າ ແລະ ສະແກນ Barcode">
          <Button
            variant="outline" size="sm"
            onClick={() => window.open("/customer-display", "_blank", "width=1024,height=768")}
          >
            <ShoppingBag className="h-4 w-4 mr-1" />
            ຈໍລູກຄ້າ
          </Button>
        </PageHeader>

      {/* Cash Float Warning */}
      {!currentFloat && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>ຍັງບໍ່ໄດ້ເປີດ Shift — ຂໍແນະນຳໃຫ້ເປີດກ່ອນຂາຍ</span>
            <Button size="sm" variant="outline" asChild>
              <a href="/cash-float">
                <Wallet className="h-3 w-3 mr-1" /> ເປີດ Shift
              </a>
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {currentFloat && (
        <Alert className="border-green-500/50 bg-green-50 dark:bg-green-950/20">
          <Wallet className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700 dark:text-green-400">
            Shift #{currentFloat.float_id} ເປີດຢູ່ — ເງິນ {Number(currentFloat.open_amount).toLocaleString()} ກີບ
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* Left: Product Search */}
        <div className="space-y-4 lg:col-span-3">
          <Card>
            <CardContent className="p-4 space-y-3">
              {/* Barcode input */}
              <form onSubmit={handleBarcodeSubmit}>
                <div className="relative">
                  <ScanBarcode className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    ref={barcodeRef}
                    autoFocus
                    placeholder="ສະແກນ Barcode ຫຼື ປ້ອນລະຫັດ..."
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="pl-10 h-12 text-base"
                  />
                </div>
              </form>

              {/* Product search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="ຄົ້ນຫາສິນຄ້າ..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="pl-9"
                />
              </div>

              {searchResults && searchResults.length > 0 && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {searchResults.map((p: any) => (
                    <button
                      key={p.item_product_id}
                      onClick={() => addToCart(p)}
                      className="flex flex-col items-start rounded-lg border p-3 text-left transition-colors hover:bg-accent"
                    >
                      <span className="line-clamp-2 text-sm font-medium">{p.item_name}</span>
                      <span className="mt-1 text-xs text-muted-foreground">{p.item_code}</span>
                      <span className="mt-1 text-xs font-semibold text-primary">
                        {formatCurrency(
                          p.salePrices?.[0]?.selling_price || p.selling_price || 0
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                ກະຕ່າ ({cart.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <ShoppingCart className="h-12 w-12 opacity-30" />
                  <p className="mt-2 text-sm">ຍັງບໍ່ມີສິນຄ້າ</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {cart.map((item) => (
                    <div
                      key={item.item_product_id}
                      className="flex items-center gap-3 rounded-lg border p-3"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="truncate font-medium">{item.item_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatCurrency(item.unit_price)}/ໜ່ວຍ
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button size="icon" variant="outline" className="h-7 w-7"
                          onClick={() => updateQty(item.item_product_id, -1)}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <Input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => {
                            const v = parseInt(e.target.value);
                            if (v > 0)
                              setCart((c) =>
                                c.map((i) =>
                                  i.item_product_id === item.item_product_id
                                    ? { ...i, quantity: v }
                                    : i
                                )
                              );
                          }}
                          className="h-7 w-14 text-center px-1 text-sm"
                        />
                        <Button size="icon" variant="outline" className="h-7 w-7"
                          onClick={() => updateQty(item.item_product_id, 1)}>
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="w-28 text-right font-semibold text-sm">
                        {formatCurrency(item.quantity * item.unit_price - item.discount_amount)}
                      </p>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-red-600"
                        onClick={() => removeItem(item.item_product_id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Summary + Actions */}
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>ສະຫຼຸບ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Customer Search */}
              <div className="space-y-1">
                <Label className="text-xs">ລູກຄ້າ</Label>
                <CustomerSearch
                  selectedCustomer={selectedCustomer}
                  onSelect={(c) => {
                    setSelectedCustomer(c);
                    setUsePoints(false);
                    setRedeemPoints(0);
                  }}
                  onQuickRegister={(val) => {
                    setQuickRegisterValue(val);
                    setQuickRegisterOpen(true);
                  }}
                />
              </div>

              {/* Warehouse — read-only, ຕາມ assignment ຂອງພະນັກງານ */}
              <div className="space-y-1">
                <Label className="text-xs">ຄັງ</Label>
                <div className="flex items-center gap-2 h-9 rounded-md border bg-muted px-3 text-sm text-muted-foreground">
                  {warehouseName ?? (
                    <span className="text-destructive">⚠ ຍັງບໍ່ໄດ້ assign ສາງ — ຕິດຕໍ່ Admin</span>
                  )}
                  {warehouseName && warehouseLevel && (
                    <Badge variant={warehouseLevel === "main" ? "default" : "secondary"} className="text-xs">
                      {warehouseLevelLabel[warehouseLevel] || warehouseLevel}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Discount */}
              <div className="space-y-1">
                <Label className="text-xs">ສ່ວນຫຼຸດ (ກີບ)</Label>
                <Input type="number" min={0} value={billDiscount}
                  onChange={(e) => setBillDiscount(parseFloat(e.target.value) || 0)} />
              </div>

              {/* Totals */}
              <div className="space-y-1.5 border-t pt-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ລວມ:</span>
                  <span>{formatCurrency(subTotal)}</span>
                </div>
                {vatEnabled && vatInclusive && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>VAT (Inclusive):</span>
                    <span className="text-xs">ລວມໃນລາຄາແລ້ວ</span>
                  </div>
                )}
                {vatEnabled && !vatInclusive && vatAmount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">VAT (+):</span>
                    <span className="text-amber-600">+ {formatCurrency(vatAmount)}</span>
                  </div>
                )}
                {billDiscount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">ສ່ວນຫຼຸດ:</span>
                    <span className="text-red-600">- {formatCurrency(billDiscount)}</span>
                  </div>
                )}
                {redeemDiscount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">ໃຊ້ {redeemPoints} pts:</span>
                    <span className="text-purple-600">- {formatCurrency(redeemDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t pt-2 text-lg font-bold">
                  <span>ລວມສຸດທິ:</span>
                  <span className="text-primary">{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              <Can page="/sales/pos" action="create">
                <Button size="lg" className="w-full" disabled={cart.length === 0}
                  onClick={() => setCheckoutOpen(true)}>
                  <Check className="h-4 w-4 mr-1" /> ຊຳລະເງິນ
                </Button>
              </Can>
              {cart.length > 0 && (
                <Can page="/sales/pos" action="delete">
                  <Button variant="outline" className="w-full" onClick={clearCart}>
                    <X className="h-4 w-4 mr-1" /> ລ້າງກະຕ່າ
                  </Button>
                </Can>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Checkout Dialog ───────────────────────────────────── */}
      <Dialog open={checkoutOpen} onOpenChange={(v) => {
        setCheckoutOpen(v);
        if (!v) setCashReceive(0);
      }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>ຊຳລະເງິນ</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Grand Total */}
            <div className="rounded-xl bg-muted p-4 text-center">
              <p className="text-sm text-muted-foreground">ລວມສຸດທິ</p>
              <p className="text-3xl font-bold text-primary">{formatCurrency(grandTotal)}</p>
            </div>

            {/* Points Redeem (ຖ້າມີລູກຄ້າ + ມີ points) */}
            {selectedCustomer && (selectedCustomer.points ?? 0) > 0 && memberSettings?.enabled === 1 && (
              <div className="rounded-lg border border-purple-200 bg-purple-50 dark:bg-purple-950/20 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">ໃຊ້ Points</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedCustomer.tier?.tier_icon} {selectedCustomer.points} pts ທີ່ມີ
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setUsePoints((v) => !v);
                      if (usePoints) setRedeemPoints(0);
                    }}
                    className={`relative h-6 w-11 rounded-full transition-colors ${usePoints ? "bg-purple-600" : "bg-muted"}`}
                  >
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${usePoints ? "translate-x-[22px]" : "translate-x-0.5"}`} />
                  </button>
                </div>
                {usePoints && (
                  <div className="space-y-1">
                    <div className="flex gap-2 items-center">
                      <Input
                        type="number"
                        min={0}
                        max={selectedCustomer.points}
                        step={memberSettings.redeem_per}
                        value={redeemPoints || ""}
                        placeholder="0"
                        onChange={(e) => {
                          const v = Math.min(parseInt(e.target.value) || 0, selectedCustomer.points);
                          setRedeemPoints(v);
                        }}
                        className="text-base"
                      />
                      <Button
                        size="sm" variant="outline"
                        onClick={() => setRedeemPoints(selectedCustomer.points)}
                      >
                        ໝົດ
                      </Button>
                    </div>
                    {redeemPoints > 0 && (
                      <p className="text-xs text-purple-700">
                        = ຫຼຸດ {formatCurrency(Math.floor(redeemPoints / memberSettings.redeem_per) * memberSettings.redeem_value)} ກີບ
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Payment: ສົດ optional, ໂອນ = ທີ່ເຫຼືອ */}
            <div className="rounded-md border p-3 space-y-3">
              <div className="flex items-center gap-3">
                <Label className="text-sm w-16 shrink-0">ສົດ</Label>
                <Input
                  type="number" min={0}
                  value={cashReceive || ""}
                  placeholder="0"
                  onChange={(e) => setCashReceive(parseFloat(e.target.value) || 0)}
                  className="text-base"
                />
              </div>
              <div className="flex items-center justify-between text-sm border-t pt-2">
                <span className="text-muted-foreground">ໂອນ</span>
                <span className={`font-bold text-lg ${effectiveTransfer > 0 ? "text-blue-600" : "text-muted-foreground"}`}>
                  {formatCurrency(effectiveTransfer)}
                </span>
              </div>
            </div>

            {/* ເງິນທອນ */}
            {change > 0 && (
              <div className="rounded-lg bg-green-50 dark:bg-green-950/20 p-3 flex items-center justify-between">
                <span className="text-sm font-medium text-green-700">💵 ເງິນທອນ</span>
                <span className="text-2xl font-bold text-green-600">{formatCurrency(change)}</span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCheckoutOpen(false)}>ຍົກເລີກ</Button>
            <Button
              onClick={() => submitMutation.mutate()}
              disabled={
                submitMutation.isPending ||
                cart.length === 0 ||
                grandTotal <= 0
              }
            >
              {submitMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
              ຢືນຢັນ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Quick Register Modal ─────────────────────────────── */}
      <QuickRegisterModal
        open={quickRegisterOpen}
        initialValue={quickRegisterValue}
        onClose={() => setQuickRegisterOpen(false)}
        onSuccess={(c) => setSelectedCustomer(c)}
      />

      {/* ── Success Dialog ────────────────────────────────────── */}
      <Dialog open={!!successResult} onOpenChange={() => setSuccessResult(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="sr-only">ການຂາຍສຳເລັດ</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center py-4 text-center gap-2">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
              <Check className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-semibold">ການຂາຍສຳເລັດ!</h3>
            <p className="text-sm text-muted-foreground">{successResult?.sale?.sale_bill_number}</p>
            <p className="text-3xl font-bold text-primary">
              {formatCurrency(successResult?.sale?.grand_total_price || 0)}
            </p>
            {successResult?.change > 0 && (
              <Badge variant="secondary" className="text-sm">
                ທອນ: {formatCurrency(successResult.change)}
              </Badge>
            )}
            {/* Membership info */}
            {successResult?.membership?.pointsEarned > 0 && (
              <div className="mt-2 w-full rounded-lg bg-purple-50 dark:bg-purple-950/20 p-3 text-center space-y-1">
                <p className="text-sm font-semibold text-purple-700">
                  ✨ ໄດ້ຮັບ +{successResult.membership.pointsEarned} points!
                </p>
                <p className="text-xs text-muted-foreground">
                  ລວມ: {successResult.membership.newBalance} pts
                </p>
                {successResult.membership.tierUpgraded && (
                  <p className="text-sm font-bold text-purple-600">
                    🎉 ອັບເກຣດເປັນ {successResult.membership.newTier?.tier_icon} {successResult.membership.newTier?.tier_name}!
                  </p>
                )}
              </div>
            )}
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Can page="/sales/pos" action="print">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => handlePrintReceipt(successResult?.sale?.sale_item_id)}
              >
                <Printer className="h-4 w-4 mr-1" /> ພິມໃບຮັບເງິນ
              </Button>
            </Can>
            <Button className="w-full" onClick={() => setSuccessResult(null)}>
              ຂາຍຕໍ່
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </PageGuard>
  );
}
