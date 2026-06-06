"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ShoppingBasket,
  Coffee,
  Apple,
  Pizza,
  Shirt,
  Smartphone,
  Home,
  Sparkles,
  Package,
  ChevronRight,
} from "lucide-react";
import { categoryApi } from "@/api";

const ICONS = [
  ShoppingBasket,
  Coffee,
  Apple,
  Pizza,
  Shirt,
  Smartphone,
  Home,
  Sparkles,
];

const COLORS = [
  "from-blue-light-5 to-blue-light-4 text-blue",
  "from-yellow-light-2 to-yellow-light-1 text-yellow-dark",
  "from-green-light-6 to-green-light-5 text-green",
  "from-red-light-6 to-red-light-5 text-red",
  "from-blue-light-4 to-blue-light-3 text-blue-dark",
  "from-green-light-5 to-green-light-4 text-green-dark",
  "from-yellow-light-1 to-yellow-light text-yellow-dark-2",
  "from-red-light-5 to-red-light-4 text-red-dark",
];

export function Categories() {
  const { data, isLoading } = useQuery({
    queryKey: ["categories", "home"],
    queryFn: () =>
      categoryApi.getAll({ limit: 8 }).then((r) => r.data.data),
  });

  return (
    <section className="py-12">
      <div className="container-custom">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <span className="section-title text-blue">
              <ShoppingBasket className="h-4 w-4" />
              ປະເພດສິນຄ້າ
            </span>
            <h2 className="mt-1 text-2xl font-bold text-dark md:text-3xl">
              ຄົ້ນຫາສິນຄ້າຕາມປະເພດ
            </h2>
          </div>
          <Link
            href="/categories"
            className="hidden items-center gap-1 text-sm font-medium text-blue hover:underline sm:flex"
          >
            ເບິ່ງທັງໝົດ
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-square rounded-xl bg-gray-1 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8">
            {(data || []).slice(0, 8).map((cat: any, i: number) => {
              const Icon = ICONS[i % ICONS.length];
              const color = COLORS[i % COLORS.length];
              return (
                <Link
                  key={cat.item_product_category_id}
                  href={`/products?category=${cat.item_product_category_id}`}
                  className="group flex flex-col items-center gap-3 rounded-xl border border-gray-3 bg-white p-4 transition-all hover:-translate-y-1 hover:shadow-3"
                >
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${color} transition-transform group-hover:scale-110`}
                  >
                    <Icon className="h-7 w-7" />
                  </div>
                  <p className="text-center text-sm font-medium text-dark line-clamp-2">
                    {cat.item_product_category_name}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
