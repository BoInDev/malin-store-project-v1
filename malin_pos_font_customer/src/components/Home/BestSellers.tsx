"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, ChevronRight } from "lucide-react";
import { productApi } from "@/api";
import { ProductCard } from "@/components/Common/ProductCard";

export function BestSellers() {
  const { data, isLoading } = useQuery({
    queryKey: ["products", "best-sellers"],
    queryFn: () =>
      productApi.getAll({ limit: 8, status_id: 1 }).then((r) => r.data.data),
  });

  return (
    <section className="bg-gray-1 py-12">
      <div className="container-custom">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <span className="section-title text-red">
              <TrendingUp className="h-4 w-4" />
              ຂາຍດີທີ່ສຸດ
            </span>
            <h2 className="mt-1 text-2xl font-bold text-dark md:text-3xl">
              ສິນຄ້າຂາຍດີ
            </h2>
          </div>
          <Link
            href="/products?sort=best-seller"
            className="hidden items-center gap-1 text-sm font-medium text-blue hover:underline sm:flex"
          >
            ເບິ່ງທັງໝົດ
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-lg bg-gray-2 animate-pulse" />
            ))}
          </div>
        ) : !data || data.length === 0 ? (
          <div className="rounded-lg bg-white p-12 text-center">
            <p className="text-dark-4">ບໍ່ມີສິນຄ້າ</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.map((product: any) => (
              <ProductCard key={product.item_product_id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
