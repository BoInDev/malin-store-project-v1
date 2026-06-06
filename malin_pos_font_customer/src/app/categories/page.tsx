"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronRight,
  Package,
  Loader2,
  ShoppingBasket,
  Coffee,
  Apple,
  Pizza,
  Shirt,
  Smartphone,
  Home,
  Sparkles,
} from "lucide-react";
import { categoryApi } from "@/api";

const ICONS = [ShoppingBasket, Coffee, Apple, Pizza, Shirt, Smartphone, Home, Sparkles];

const COLORS = [
  "bg-blue-light-5 text-blue",
  "bg-yellow-light-2 text-yellow-dark",
  "bg-green-light-6 text-green",
  "bg-red-light-6 text-red",
  "bg-blue-light-4 text-blue-dark",
  "bg-green-light-5 text-green-dark",
  "bg-yellow-light-1 text-yellow-dark-2",
  "bg-red-light-5 text-red-dark",
];

export default function CategoriesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["categories", "all"],
    queryFn: () => categoryApi.getAll().then((r) => r.data.data || []),
  });

  return (
    <div className="bg-gray-1 py-8">
      <div className="container-custom">
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <span className="text-dark">ປະເພດສິນຄ້າ</span>
        </nav>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-dark md:text-3xl">ປະເພດສິນຄ້າທັງໝົດ</h1>
          <p className="mt-1 text-sm text-dark-4">
            ເລືອກປະເພດທີ່ສົນໃຈ
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-blue" />
          </div>
        ) : !data || data.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-1">
            <Package className="mx-auto h-16 w-16 text-gray-4" />
            <h2 className="mt-4 text-xl font-semibold text-dark">ຍັງບໍ່ມີປະເພດ</h2>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {data.map((cat: any, i: number) => {
              const Icon = ICONS[i % ICONS.length];
              const color = COLORS[i % COLORS.length];
              return (
                <Link
                  key={cat.item_product_category_id}
                  href={`/products?category=${cat.item_product_category_id}`}
                  className="group flex flex-col items-center gap-3 rounded-2xl bg-white p-6 shadow-1 transition hover:-translate-y-1 hover:shadow-3"
                >
                  <div
                    className={`flex h-20 w-20 items-center justify-center rounded-2xl ${color} transition-transform group-hover:scale-110`}
                  >
                    <Icon className="h-10 w-10" />
                  </div>
                  <p className="text-center font-medium text-dark line-clamp-2">
                    {cat.item_product_category_name}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
