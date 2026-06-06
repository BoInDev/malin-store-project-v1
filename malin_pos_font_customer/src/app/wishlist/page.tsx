"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ChevronRight,
  Heart,
  Trash2,
  ShoppingCart,
  Package,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { useWishlistStore } from "@/store/wishlist.store";
import { useCartStore } from "@/store/cart.store";
import { formatCurrency, getImageUrl } from "@/lib/utils";

export default function WishlistPage() {
  const { items, removeItem, clearAll } = useWishlistStore();
  const addToCart = useCartStore((s) => s.addItem);

  const handleAddToCart = (item: any) => {
    addToCart({
      item_product_id: item.item_product_id,
      item_name: item.item_name,
      image: item.image,
      unit_price: item.unit_price,
    });
    toast.success(`ເພີ່ມ ${item.item_name} ໃສ່ກະຕ່າແລ້ວ`);
  };

  return (
    <div className="bg-gray-1 py-8">
      <div className="container-custom">
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <span className="text-dark">ສິນຄ້າທີ່ມັກ</span>
        </nav>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-dark md:text-3xl">ສິນຄ້າທີ່ມັກ</h1>
            <p className="mt-1 text-sm text-dark-4">{items.length} ສິນຄ້າ</p>
          </div>
          {items.length > 0 && (
            <button
              onClick={() => {
                if (confirm("ລ້າງລາຍການທັງໝົດ?")) {
                  clearAll();
                  toast.success("ລ້າງແລ້ວ");
                }
              }}
              className="text-sm text-red hover:underline"
            >
              ລ້າງທັງໝົດ
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-1">
            <Heart className="mx-auto h-16 w-16 text-gray-4" />
            <h2 className="mt-4 text-xl font-semibold text-dark">ຍັງບໍ່ມີລາຍການທີ່ມັກ</h2>
            <p className="mt-1 text-sm text-dark-4">
              ຄົ້ນຫາສິນຄ້າທີ່ມັກແລ້ວເພີ່ມໃສ່ລາຍການ
            </p>
            <Link href="/products" className="btn-primary mt-6 inline-flex">
              <ShoppingBag className="h-4 w-4" />
              ຄົ້ນຫາສິນຄ້າ
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.item_product_id}
                className="rounded-2xl bg-white p-4 shadow-1 transition hover:shadow-3"
              >
                <Link
                  href={`/products/${item.item_product_id}`}
                  className="relative block aspect-square overflow-hidden rounded-lg bg-gray-1"
                >
                  {item.image ? (
                    <Image
                      src={getImageUrl(item.image, "products")}
                      alt={item.item_name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Package className="h-16 w-16 text-gray-4" />
                    </div>
                  )}
                </Link>

                <Link
                  href={`/products/${item.item_product_id}`}
                  className="mt-3 block font-medium text-dark hover:text-blue line-clamp-2"
                >
                  {item.item_name}
                </Link>
                <p className="mt-2 text-lg font-bold text-blue">
                  {formatCurrency(item.unit_price)}
                </p>

                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="btn-primary flex-1"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    ໃສ່ກະຕ່າ
                  </button>
                  <button
                    onClick={() => {
                      removeItem(item.item_product_id);
                      toast.success("ລຶບແລ້ວ");
                    }}
                    className="flex h-12 w-12 items-center justify-center rounded-md border border-gray-3 text-red hover:bg-red-light-6"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
