"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Package,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart.store";
import { useAuthStore } from "@/store/auth.store";
import { formatCurrency, getImageUrl } from "@/lib/utils";

export default function CartPage() {
  const router = useRouter();
  const { items, updateQty, removeItem, clearCart, subtotal } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const subtotalAmount = subtotal();
  const shipping = subtotalAmount >= 500000 ? 0 : 30000;
  const total = subtotalAmount + shipping;

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.info("ກະລຸນາເຂົ້າສູ່ລະບົບກ່ອນ");
      router.push("/signin");
      return;
    }
    router.push("/checkout");
  };

  return (
    <div className="bg-gray-1 py-8">
      <div className="container-custom">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <span className="text-dark">ກະຕ່າສິນຄ້າ</span>
        </nav>

        <h1 className="mb-6 text-2xl font-bold text-dark md:text-3xl">ກະຕ່າສິນຄ້າ</h1>

        {items.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-1">
            <ShoppingCart className="mx-auto h-16 w-16 text-gray-4" />
            <h2 className="mt-4 text-xl font-semibold text-dark">ກະຕ່າຂອງທ່ານຫວ່າງເປົ່າ</h2>
            <p className="mt-1 text-sm text-dark-4">
              ເລີ່ມຊື້ສິນຄ້າເພື່ອເພີ່ມໃສ່ກະຕ່າ
            </p>
            <Link href="/products" className="btn-primary mt-6 inline-flex">
              <ShoppingBag className="h-4 w-4" />
              ເລີ່ມຊື້ສິນຄ້າ
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_400px]">
            {/* Items */}
            <div className="space-y-4">
              <div className="rounded-2xl bg-white shadow-1">
                {/* Header */}
                <div className="hidden border-b border-gray-3 px-6 py-3 text-sm font-medium text-dark-4 sm:grid sm:grid-cols-[1fr_120px_120px_40px]">
                  <p>ສິນຄ້າ</p>
                  <p className="text-center">ຈຳນວນ</p>
                  <p className="text-right">ລວມ</p>
                  <p></p>
                </div>

                {items.map((item) => (
                  <div
                    key={item.item_product_id}
                    className="border-b border-gray-3 p-4 last:border-0 sm:grid sm:grid-cols-[1fr_120px_120px_40px] sm:items-center sm:gap-4 sm:p-6"
                  >
                    {/* Product */}
                    <div className="flex gap-3">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-1">
                        {item.image ? (
                          <Image
                            src={getImageUrl(item.image, "products")}
                            alt={item.item_name}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Package className="h-8 w-8 text-gray-4" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/products/${item.item_product_id}`}
                          className="font-medium text-dark hover:text-blue line-clamp-2"
                        >
                          {item.item_name}
                        </Link>
                        <p className="mt-1 text-sm text-dark-4">
                          {formatCurrency(item.unit_price)}
                          {item.pack_type_name && ` / ${item.pack_type_name}`}
                        </p>
                      </div>
                    </div>

                    {/* Quantity */}
                    <div className="mt-3 sm:mt-0 sm:flex sm:justify-center">
                      <div className="flex w-fit items-center rounded-md border border-gray-3">
                        <button
                          onClick={() => updateQty(item.item_product_id, item.quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center text-dark hover:bg-gray-1"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-12 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQty(item.item_product_id, item.quantity + 1)}
                          className="flex h-9 w-9 items-center justify-center text-dark hover:bg-gray-1"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Total */}
                    <p className="mt-3 text-right text-lg font-bold text-blue sm:mt-0">
                      {formatCurrency(item.unit_price * item.quantity)}
                    </p>

                    {/* Remove */}
                    <div className="mt-3 sm:mt-0 sm:flex sm:justify-end">
                      <button
                        onClick={() => {
                          removeItem(item.item_product_id);
                          toast.success("ລຶບອອກຈາກກະຕ່າ");
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-md text-red hover:bg-red-light-6"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between">
                <Link href="/products" className="btn-outline">
                  ສືບຕໍ່ຊື້
                </Link>
                <button
                  onClick={() => {
                    if (confirm("ຕ້ອງການລ້າງກະຕ່າທັງໝົດ?")) {
                      clearCart();
                      toast.success("ລ້າງກະຕ່າແລ້ວ");
                    }
                  }}
                  className="text-red hover:underline"
                >
                  ລ້າງກະຕ່າທັງໝົດ
                </button>
              </div>
            </div>

            {/* Summary */}
            <aside>
              <div className="sticky top-24 rounded-2xl bg-white p-6 shadow-1">
                <h2 className="text-lg font-bold text-dark">ສະຫຼຸບ</h2>
                <div className="mt-4 space-y-3 border-b border-gray-3 pb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-4">ຍອດລວມ</span>
                    <span className="font-medium text-dark">{formatCurrency(subtotalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-4">ຄ່າສົ່ງ</span>
                    <span className={`font-medium ${shipping === 0 ? "text-green" : "text-dark"}`}>
                      {shipping === 0 ? "ຟຣີ" : formatCurrency(shipping)}
                    </span>
                  </div>
                  {subtotalAmount < 500000 && (
                    <p className="rounded-md bg-yellow-light-2 p-2 text-xs text-yellow-dark-2">
                      ຊື້ເພີ່ມ {formatCurrency(500000 - subtotalAmount)} ເພື່ອຮັບການສົ່ງຟຣີ
                    </p>
                  )}
                </div>

                <div className="mt-4 flex justify-between">
                  <span className="text-base font-semibold text-dark">ລວມສຸດທິ</span>
                  <span className="text-2xl font-bold text-blue">{formatCurrency(total)}</span>
                </div>

                <button onClick={handleCheckout} className="btn-primary mt-6 w-full">
                  ດຳເນີນການຊຳລະ
                  <ArrowRight className="h-4 w-4" />
                </button>

                {!isAuthenticated && (
                  <p className="mt-3 text-center text-xs text-dark-4">
                    ກະລຸນາ{" "}
                    <Link href="/signin" className="text-blue hover:underline">
                      ເຂົ້າສູ່ລະບົບ
                    </Link>{" "}
                    ກ່ອນຊຳລະເງິນ
                  </p>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
