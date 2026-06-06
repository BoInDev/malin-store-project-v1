"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronRight,
  Heart,
  ShoppingCart,
  Star,
  Truck,
  Shield,
  RotateCcw,
  Plus,
  Minus,
  Package,
  Loader2,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { productApi } from "@/api";
import { useCartStore } from "@/store/cart.store";
import { useWishlistStore } from "@/store/wishlist.store";
import { formatCurrency, getImageUrl } from "@/lib/utils";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = parseInt(params.id as string);
  const [quantity, setQuantity] = useState(1);

  const addToCart = useCartStore((s) => s.addItem);
  const { toggleItem, isInWishlist } = useWishlistStore();

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: () => productApi.getById(id).then((r) => r.data.data),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-custom py-20 text-center">
        <Package className="mx-auto h-16 w-16 text-gray-4" />
        <h2 className="mt-4 text-2xl font-bold text-dark">ບໍ່ພົບສິນຄ້າ</h2>
        <Link href="/products" className="btn-primary mt-6 inline-flex">
          ກັບໄປຍັງລາຍການສິນຄ້າ
        </Link>
      </div>
    );
  }

  const salePrice = product.salePrices?.[0];
  // selling_price = ລາຄາຂາຍຈິງ (ຕ່ຳ), discount_price = ລາຄາເຕັມກ່ອນລົດ (ສູງ)
  const sellingPrice = parseFloat(salePrice?.selling_price || product.selling_price || "0");
  const originalPrice = parseFloat(salePrice?.discount_price || "0");
  const hasDiscount = originalPrice > 0 && originalPrice > sellingPrice;
  const price = sellingPrice;
  const discountPct = hasDiscount
    ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100)
    : 0;

  const inWishlist = isInWishlist(product.item_product_id);

  const handleAddToCart = () => {
    addToCart({
      item_product_id: product.item_product_id,
      item_name: product.item_name,
      item_code: product.item_code,
      image: product.image,
      unit_price: price,
      quantity,
      pack_type_name: product.packType?.item_pack_type_name,
    });
    toast.success(`ເພີ່ມ ${quantity} ${product.item_name} ໃສ່ກະຕ່າແລ້ວ`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/checkout");
  };

  return (
    <div className="bg-gray-1 py-8">
      <div className="container-custom">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <Link href="/products" className="text-dark-4 hover:text-blue">ສິນຄ້າ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <span className="text-dark line-clamp-1">{product.item_name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 rounded-2xl bg-white p-6 shadow-1 md:grid-cols-2">
          {/* Image */}
          <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-1">
            {product.image ? (
              <Image
                src={getImageUrl(product.image, "products")}
                alt={product.item_name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Package className="h-32 w-32 text-gray-4" />
              </div>
            )}
            {hasDiscount ? (
              <span className="absolute left-4 top-4 rounded-full bg-red px-3 py-1 text-sm font-bold text-white">
                -{discountPct}%
              </span>
            ) : product.status_id === 1 ? (
              <span className="absolute left-4 top-4 rounded-full bg-blue px-3 py-1 text-sm font-medium text-white">
                ໃໝ່
              </span>
            ) : null}
          </div>

          {/* Info */}
          <div>
            {product.category && (
              <Link
                href={`/products?category=${product.item_product_category_id}`}
                className="text-sm font-medium text-blue hover:underline"
              >
                {product.category.item_product_category_name}
              </Link>
            )}
            <h1 className="mt-2 text-2xl font-bold text-dark md:text-3xl">
              {product.item_name}
            </h1>

            {/* Stars + reviews */}
            <div className="mt-3 flex items-center gap-3">
              <div className="flex items-center gap-1 text-yellow">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className={`h-4 w-4 ${i <= 4 ? "fill-current" : ""}`} />
                ))}
              </div>
              <span className="text-sm text-dark-4">(125 ການປະເມີນ)</span>
              <span className="text-sm text-green">ມີໃນສະຕັອກ</span>
            </div>

            {/* Price */}
            <div className="mt-4 rounded-lg bg-gray-1 p-4">
              <p className="text-sm text-dark-4">ລາຄາ</p>
              <div className="mt-1 flex items-end gap-3">
                <p className="text-3xl font-bold text-blue">{formatCurrency(price)}</p>
                {hasDiscount && (
                  <p className="mb-1 text-base text-dark-4 line-through">{formatCurrency(originalPrice)}</p>
                )}
              </div>
              {hasDiscount && (
                <span className="mt-1 inline-block rounded-full bg-red/10 px-2 py-0.5 text-xs font-semibold text-red">
                  ປະຫຍັດ {discountPct}%
                </span>
              )}
              {product.packType && (
                <p className="mt-1 text-sm text-dark-4">
                  ຕໍ່ {product.packType.item_pack_type_name}
                </p>
              )}
            </div>

            {/* Code/Barcode */}
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {product.item_code && (
                <div>
                  <p className="text-dark-4">ລະຫັດ</p>
                  <p className="font-medium text-dark">{product.item_code}</p>
                </div>
              )}
              {product.barcode && (
                <div>
                  <p className="text-dark-4">Barcode</p>
                  <p className="font-medium text-dark">{product.barcode}</p>
                </div>
              )}
            </div>

            {/* Quantity */}
            <div className="mt-6">
              <p className="label-field">ຈຳນວນ</p>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-md border border-gray-3">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-10 w-10 items-center justify-center text-dark hover:bg-gray-1"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 border-x border-gray-3 py-2 text-center font-medium outline-none"
                  />
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="flex h-10 w-10 items-center justify-center text-dark hover:bg-gray-1"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm text-dark-4">
                  ລວມ:{" "}
                  <span className="font-bold text-dark">
                    {formatCurrency(price * quantity)}
                  </span>
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={handleAddToCart} className="btn-outline flex-1">
                <ShoppingCart className="h-4 w-4" />
                ໃສ່ກະຕ່າ
              </button>
              <button onClick={handleBuyNow} className="btn-primary flex-1">
                <Check className="h-4 w-4" />
                ຊື້ດຽວນີ້
              </button>
              <button
                onClick={() =>
                  toggleItem({
                    item_product_id: product.item_product_id,
                    item_name: product.item_name,
                    image: product.image,
                    unit_price: price,
                  })
                }
                className={`flex h-12 w-12 items-center justify-center rounded-md border transition ${
                  inWishlist
                    ? "border-red bg-red text-white"
                    : "border-gray-3 text-dark hover:border-red hover:text-red"
                }`}
              >
                <Heart className={`h-5 w-5 ${inWishlist ? "fill-current" : ""}`} />
              </button>
            </div>

            {/* Features */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-gray-3 pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-blue" />
                <p className="text-sm text-dark">ຈັດສົ່ງໄວ</p>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-green" />
                <p className="text-sm text-dark">ຮັບປະກັນແທ້</p>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="h-5 w-5 text-yellow-dark" />
                <p className="text-sm text-dark">ຄືນເງິນ 7 ວັນ</p>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-6 rounded-2xl bg-white p-6 shadow-1">
          <h2 className="text-xl font-bold text-dark">ລາຍລະອຽດສິນຄ້າ</h2>
          <div className="mt-4 space-y-2 text-dark-3">
            <p>ສິນຄ້າຄຸນນະພາບສູງ ຈາກ Malin Store</p>
            <ul className="ml-4 list-disc space-y-1 text-sm">
              <li>ຊື່ສິນຄ້າ: {product.item_name}</li>
              {product.item_code && <li>ລະຫັດ: {product.item_code}</li>}
              {product.category && (
                <li>ປະເພດ: {product.category.item_product_category_name}</li>
              )}
              {product.packType && (
                <li>ຫົວໜ່ວຍ: {product.packType.item_pack_type_name}</li>
              )}
              <li>ຮັບປະກັນສິນຄ້າແທ້ 100%</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
