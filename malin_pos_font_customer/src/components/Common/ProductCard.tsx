"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingCart, Eye, Package, Star } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart.store";
import { useWishlistStore } from "@/store/wishlist.store";
import { formatCurrency } from "@/lib/utils";

interface ProductCardProps {
  product: any;
}

export function ProductCard({ product }: ProductCardProps) {
  const addToCart = useCartStore((s) => s.addItem);
  const { toggleItem, isInWishlist } = useWishlistStore();

  const inWishlist = isInWishlist(product.item_product_id);
  const salePrice = product.salePrices?.[0];
  // selling_price = ລາຄາຂາຍຈິງ (ຕ່ຳ), discount_price = ລາຄາເຕັມກ່ອນລົດ (ສູງ)
  const sellingPrice = parseFloat(salePrice?.selling_price || product.selling_price || "0");
  const originalPrice = parseFloat(salePrice?.discount_price || "0");
  const hasDiscount = originalPrice > 0 && originalPrice > sellingPrice;
  const price = sellingPrice;
  const discountPct = hasDiscount
    ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({
      item_product_id: product.item_product_id,
      item_name: product.item_name,
      item_code: product.item_code,
      image: product.image_url, // ✅ ປ່ຽນຈາກ image → image_url
      unit_price: price,
      pack_type_name: product.packType?.item_pack_type_name,
    });
    toast.success(`ເພີ່ມ "${product.item_name}" ໃສ່ກະຕ່າແລ້ວ`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleItem({
      item_product_id: product.item_product_id,
      item_name: product.item_name,
      image: product.image_url, // ✅ ປ່ຽນຈາກ image → image_url
      unit_price: price,
    });
    toast.success(inWishlist ? "ລຶບອອກຈາກລາຍການທີ່ມັກ" : "ເພີ່ມໃນລາຍການທີ່ມັກ");
  };

  return (
    <Link href={`/products/${product.item_product_id}`} className="product-card block overflow-hidden">
      {/* Image */}
      <div className="relative aspect-square overflow-hidden rounded-t-lg bg-gray-1">
        {product.image_url ? ( // ✅ ປ່ຽນຈາກ product.image → product.image_url
          <Image
            src={product.image_url} // ✅ ໃຊ້ image_url ໂດຍກົງ
            alt={product.item_name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Package className="h-16 w-16 text-gray-4" />
          </div>
        )}

        {/* Badge */}
        {hasDiscount ? (
          <span className="absolute left-3 top-3 rounded-full bg-red px-2.5 py-0.5 text-xs font-bold text-white">
            -{discountPct}%
          </span>
        ) : product.status_id === 1 ? (
          <span className="absolute left-3 top-3 rounded-full bg-blue px-2.5 py-0.5 text-xs font-medium text-white">
            ໃໝ່
          </span>
        ) : null}

        {/* Hover Actions */}
        <div className="absolute inset-x-0 bottom-0 flex translate-y-full flex-col gap-1.5 p-3 transition-transform group-hover:translate-y-0">
          <button
            onClick={handleAddToCart}
            className="flex items-center justify-center gap-2 rounded-md bg-blue py-2 text-sm font-medium text-white shadow-lg hover:bg-blue-dark"
          >
            <ShoppingCart className="h-4 w-4" />
            ເພີ່ມໃສ່ກະຕ່າ
          </button>
        </div>

        {/* Wishlist + Quick view */}
        <div className="absolute right-3 top-3 flex flex-col gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={handleWishlist}
            className={`flex h-9 w-9 items-center justify-center rounded-full shadow-lg transition ${
              inWishlist
                ? "bg-red text-white"
                : "bg-white text-dark hover:bg-red hover:text-white"
            }`}
          >
            <Heart className={`h-4 w-4 ${inWishlist ? "fill-current" : ""}`} />
          </button>
          <Link
            href={`/products/${product.item_product_id}`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-dark shadow-lg transition hover:bg-blue hover:text-white"
          >
            <Eye className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {product.category && (
          <p className="text-xs text-blue">{product.category.item_product_category_name}</p>
        )}
        <h3 className="mt-1 font-medium text-dark line-clamp-2 group-hover:text-blue">
          {product.item_name}
        </h3>

        {/* Stars */}
        <div className="mt-2 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star
              key={i}
              className={`h-3 w-3 ${
                i <= 4 ? "fill-yellow text-yellow" : "text-gray-3"
              }`}
            />
          ))}
          <span className="text-xs text-dark-4">(4.0)</span>
        </div>

        {/* Price */}
        <div className="mt-2 flex items-center justify-between">
          <div>
            <p className="text-lg font-bold text-dark">{formatCurrency(price)}</p>
            {hasDiscount && (
              <p className="text-xs text-dark-4 line-through">{formatCurrency(originalPrice)}</p>
            )}
          </div>
          {product.packType && (
            <span className="text-xs text-dark-4">/{product.packType.item_pack_type_name}</span>
          )}
        </div>
      </div>
    </Link>
  );
}