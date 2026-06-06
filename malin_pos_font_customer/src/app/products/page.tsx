"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronRight,
  Filter,
  Search,
  X,
  Grid3x3,
  List,
  Loader2,
  Package,
  ChevronLeft,
} from "lucide-react";
import { productApi, categoryApi } from "@/api";
import { ProductCard } from "@/components/Common/ProductCard";

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "");
  const [sortBy, setSortBy] = useState("newest");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filterOpen, setFilterOpen] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ["categories", "all"],
    queryFn: () => categoryApi.getAll().then((r) => r.data.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["products", page, search, selectedCategory, sortBy],
    queryFn: () =>
      productApi
        .getAll({
          page,
          limit: 12,
          search: search || undefined,
          category_id: selectedCategory || undefined,
          status_id: 1,
        })
        .then((r) => r.data),
  });

  const handleClearFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setSortBy("newest");
    setPage(1);
  };

  const totalPages = data?.pagination?.totalPages || 1;

  return (
    <div className="bg-gray-1 py-8">
      <div className="container-custom">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <a href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</a>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <span className="text-dark">ສິນຄ້າທັງໝົດ</span>
        </nav>

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-dark">ສິນຄ້າທັງໝົດ</h1>
            <p className="mt-1 text-sm text-dark-4">
              ພົບ {data?.pagination?.totalItems || 0} ສິນຄ້າ
            </p>
          </div>
          <button
            onClick={() => setFilterOpen(true)}
            className="flex items-center gap-2 rounded-md border border-gray-3 bg-white px-4 py-2 text-sm font-medium text-dark hover:bg-gray-1 lg:hidden"
          >
            <Filter className="h-4 w-4" />
            ກັ່ນຕອງ
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          {/* Sidebar filters */}
          <aside
            className={`${
              filterOpen ? "fixed inset-0 z-50 overflow-auto bg-white p-4" : "hidden"
            } lg:relative lg:block lg:p-0`}
          >
            <div className="mb-4 flex items-center justify-between lg:hidden">
              <h3 className="text-lg font-bold">ກັ່ນຕອງ</h3>
              <button onClick={() => setFilterOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Search */}
              <div className="rounded-lg bg-white p-4 shadow-1">
                <h3 className="mb-3 font-semibold text-dark">ຄົ້ນຫາ</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-4" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="ຄົ້ນຫາ..."
                    className="input-field pl-9"
                  />
                </div>
              </div>

              {/* Categories */}
              <div className="rounded-lg bg-white p-4 shadow-1">
                <h3 className="mb-3 font-semibold text-dark">ປະເພດ</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCategory("")}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition ${
                      !selectedCategory
                        ? "bg-blue text-white"
                        : "text-dark hover:bg-gray-1"
                    }`}
                  >
                    <span>ທັງໝົດ</span>
                  </button>
                  {categories?.map((c: any) => (
                    <button
                      key={c.item_product_category_id}
                      onClick={() => setSelectedCategory(String(c.item_product_category_id))}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition ${
                        selectedCategory === String(c.item_product_category_id)
                          ? "bg-blue text-white"
                          : "text-dark hover:bg-gray-1"
                      }`}
                    >
                      <span>{c.item_product_category_name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div className="rounded-lg bg-white p-4 shadow-1">
                <h3 className="mb-3 font-semibold text-dark">ຮຽງລຳດັບ</h3>
                <div className="space-y-2">
                  {[
                    { value: "newest", label: "ໃໝ່ສຸດ" },
                    { value: "price-asc", label: "ລາຄາ ຕໍ່າ → ສູງ" },
                    { value: "price-desc", label: "ລາຄາ ສູງ → ຕໍ່າ" },
                    { value: "name", label: "ຊື່ A-Z" },
                  ].map((s) => (
                    <label key={s.value} className="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="sort"
                        checked={sortBy === s.value}
                        onChange={() => setSortBy(s.value)}
                        className="h-4 w-4 accent-blue"
                      />
                      <span className="text-sm text-dark">{s.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button onClick={handleClearFilters} className="btn-outline w-full">
                ລ້າງຕົວກັ່ນຕອງ
              </button>

              {filterOpen && (
                <button
                  onClick={() => setFilterOpen(false)}
                  className="btn-primary w-full lg:hidden"
                >
                  ສະແດງສິນຄ້າ
                </button>
              )}
            </div>
          </aside>

          {/* Products grid */}
          <div>
            {/* Toolbar */}
            <div className="mb-4 flex items-center justify-between rounded-lg bg-white p-3 shadow-1">
              <div className="text-sm text-dark-4">
                ໜ້າ {page} / {totalPages}
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setView("grid")}
                  className={`rounded p-2 ${
                    view === "grid" ? "bg-blue text-white" : "text-dark-4"
                  }`}
                >
                  <Grid3x3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setView("list")}
                  className={`rounded p-2 ${
                    view === "list" ? "bg-blue text-white" : "text-dark-4"
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-blue" />
              </div>
            ) : !data?.data || data.data.length === 0 ? (
              <div className="rounded-lg bg-white p-20 text-center">
                <Package className="mx-auto h-16 w-16 text-gray-4" />
                <h3 className="mt-4 text-lg font-semibold text-dark">ບໍ່ພົບສິນຄ້າ</h3>
                <p className="mt-1 text-sm text-dark-4">
                  ທົດລອງປ່ຽນຄຳຄົ້ນຫາ ຫຼື ກັ່ນຕອງ
                </p>
              </div>
            ) : (
              <>
                <div className={
                  view === "grid"
                    ? "grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4"
                    : "space-y-4"
                }>
                  {data.data.map((product: any) => (
                    <ProductCard key={product.item_product_id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-1">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-3 bg-white text-dark hover:bg-gray-1 disabled:opacity-50"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {[...Array(Math.min(5, totalPages))].map((_, i) => {
                      const p = i + 1;
                      return (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`flex h-9 w-9 items-center justify-center rounded-md text-sm font-medium ${
                            page === p
                              ? "bg-blue text-white"
                              : "border border-gray-3 bg-white text-dark hover:bg-gray-1"
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-3 bg-white text-dark hover:bg-gray-1 disabled:opacity-50"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
      <ProductsContent />
    </Suspense>
  );
}
