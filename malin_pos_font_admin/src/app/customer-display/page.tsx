"use client";

import { useEffect, useState } from "react";
import { ShoppingBag, CheckCircle2 } from "lucide-react";

interface CartItem {
  item_product_id: number;
  item_name: string;
  quantity: number;
  unit_price: number;
  discount_amount: number;
}

interface DisplayState {
  cart: CartItem[];
  subTotal: number;
  billDiscount: number;
  vatAmount: number;
  grandTotal: number;
  storeName: string;
}

type ScreenMode = "idle" | "cart" | "success";

const fmt = (n: number) =>
  new Intl.NumberFormat("lo-LA").format(Math.round(n)) + " ກີບ";

export default function CustomerDisplayPage() {
  const [mode, setMode] = useState<ScreenMode>("idle");
  const [display, setDisplay] = useState<DisplayState | null>(null);
  const [successData, setSuccessData] = useState<{ billNumber: string; grandTotal: number; change: number } | null>(null);

  useEffect(() => {
    const channel = new BroadcastChannel("malin-pos-display");

    channel.onmessage = (e) => {
      const { type } = e.data;

      if (type === "cart_update") {
        setDisplay(e.data);
        setMode(e.data.cart?.length > 0 ? "cart" : "idle");
      } else if (type === "sale_complete") {
        setSuccessData({ billNumber: e.data.billNumber, grandTotal: e.data.grandTotal, change: e.data.change });
        setMode("success");
        setTimeout(() => {
          setMode("idle");
          setDisplay(null);
          setSuccessData(null);
        }, 6000);
      }
    };

    return () => channel.close();
  }, []);

  // ─── IDLE ───────────────────────────────────────────────────
  if (mode === "idle") {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white select-none">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white/10 mb-6">
          <ShoppingBag className="h-12 w-12 text-white" />
        </div>
        <h1 className="text-5xl font-bold tracking-tight">Malin Store</h1>
        <p className="mt-3 text-xl text-white/60">ຍິນດີຕ້ອນຮັບ</p>
        <div className="mt-16 text-sm text-white/30">Customer Display</div>
      </div>
    );
  }

  // ─── SUCCESS ─────────────────────────────────────────────────
  if (mode === "success" && successData) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-gradient-to-br from-green-900 via-emerald-800 to-green-900 text-white select-none">
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white/20 mb-6 animate-bounce">
          <CheckCircle2 className="h-16 w-16 text-white" />
        </div>
        <h2 className="text-4xl font-bold">ຂອບໃຈທ່ານ!</h2>
        <p className="mt-2 text-xl text-white/70">{successData.billNumber}</p>
        <div className="mt-8 rounded-2xl bg-white/10 px-12 py-6 text-center">
          <p className="text-lg text-white/60">ຍອດລວມ</p>
          <p className="text-5xl font-bold mt-1">{fmt(successData.grandTotal)}</p>
          {successData.change > 0 && (
            <p className="mt-3 text-2xl text-green-300">ເງິນທອນ: {fmt(successData.change)}</p>
          )}
        </div>
      </div>
    );
  }

  // ─── CART ────────────────────────────────────────────────────
  const d = display!;
  return (
    <div className="flex h-screen flex-col bg-gray-50 select-none">
      {/* Header */}
      <div className="flex items-center gap-3 bg-slate-900 px-8 py-4 text-white">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
          <ShoppingBag className="h-5 w-5" />
        </div>
        <span className="text-xl font-bold">{d.storeName}</span>
      </div>

      {/* Items list */}
      <div className="flex-1 overflow-hidden flex flex-col px-8 pt-6 pb-4">
        <div className="grid grid-cols-12 border-b pb-2 text-sm font-semibold text-gray-400 uppercase tracking-wide">
          <span className="col-span-6">ສິນຄ້າ</span>
          <span className="col-span-2 text-center">ຈຳນວນ</span>
          <span className="col-span-2 text-right">ລາຄາ/ໜ່ວຍ</span>
          <span className="col-span-2 text-right">ລວມ</span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y">
          {d.cart.map((item) => {
            const lineTotal = (item.unit_price - item.discount_amount) * item.quantity;
            return (
              <div key={item.item_product_id} className="grid grid-cols-12 py-3 items-center">
                <div className="col-span-6">
                  <p className="text-lg font-medium text-gray-800">{item.item_name}</p>
                  {item.discount_amount > 0 && (
                    <p className="text-sm text-red-500">ສ່ວນຫຼຸດ -{fmt(item.discount_amount)}/ໜ່ວຍ</p>
                  )}
                </div>
                <p className="col-span-2 text-center text-xl font-bold text-slate-700">{item.quantity}</p>
                <p className="col-span-2 text-right text-gray-500">
                  {new Intl.NumberFormat("lo-LA").format(item.unit_price)}
                </p>
                <p className="col-span-2 text-right text-lg font-semibold text-slate-800">
                  {new Intl.NumberFormat("lo-LA").format(lineTotal)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Totals footer */}
      <div className="bg-white border-t px-8 py-5 space-y-2">
        {d.billDiscount > 0 && (
          <div className="flex justify-between text-base text-red-500">
            <span>ສ່ວນຫຼຸດ Bill</span>
            <span>- {fmt(d.billDiscount)}</span>
          </div>
        )}
        {d.vatAmount > 0 && (
          <div className="flex justify-between text-base text-gray-500">
            <span>VAT</span>
            <span>+ {fmt(d.vatAmount)}</span>
          </div>
        )}
        <div className="flex items-center justify-between border-t pt-3">
          <span className="text-2xl font-bold text-gray-700">ລວມສຸດທິ</span>
          <span className="text-4xl font-bold text-blue-600">{fmt(d.grandTotal)}</span>
        </div>
      </div>
    </div>
  );
}
