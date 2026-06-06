"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Hash } from "lucide-react";
import { saleApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/utils";

type SortBy = "revenue" | "qty";

const SORT_OPTIONS: { value: SortBy; label: string; icon: any; desc: string }[] = [
  { value: "revenue", label: "ຍອດເງິນ",  icon: TrendingUp, desc: "ຈັດລຽງຕາມຍອດຂາຍ (ກີບ)" },
  { value: "qty",     label: "ຈຳນວນ",    icon: Hash,        desc: "ຈັດລຽງຕາມຈຳນວນທີ່ຂາຍ (ໜ່ວຍ)" },
];

export default function TopProductsPage() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo,   setDateTo]   = useState("");
  const [sortBy,   setSortBy]   = useState<SortBy>("revenue");

  const { data, isLoading } = useQuery({
    queryKey: ["top-products", dateFrom, dateTo, sortBy],
    queryFn: () =>
      saleApi
        .getTopProducts({
          limit: 20,
          date_from: dateFrom || undefined,
          date_to:   dateTo   || undefined,
          sort_by:   sortBy,
        })
        .then((r) => r.data.data),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="ສິນຄ້າຂາຍດີ" description="ອັນດັບສິນຄ້າທີ່ຂາຍດີທີ່ສຸດ" />

      {/* Filters + Sort toggle */}
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>ຈາກວັນທີ</Label>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>ຫາວັນທີ</Label>
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>

        {/* Sort toggle */}
        <div className="space-y-1">
          <Label>ຈັດລຽງຕາມ</Label>
          <div className="flex rounded-lg border overflow-hidden">
            {SORT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = sortBy === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => setSortBy(opt.value)}
                  className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground hover:bg-muted"
                  }`}
                  title={opt.desc}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : !data || data.length === 0 ? (
            <p className="py-12 text-center text-muted-foreground">ບໍ່ມີຂໍ້ມູນ</p>
          ) : (
            <div className="space-y-3">
              {data.map((p: any, i: number) => (
                <div key={p.item_product_id} className="flex items-center gap-4 rounded-xl border p-4">
                  {/* Rank badge */}
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${
                      i === 0 ? "bg-yellow-100 text-yellow-700" :
                      i === 1 ? "bg-slate-100  text-slate-700"  :
                      i === 2 ? "bg-orange-100 text-orange-700" :
                                "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </div>

                  {/* Product info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{p.product?.item_name ?? "—"}</p>
                    <p className="text-sm text-muted-foreground">
                      ຂາຍ {formatNumber(p.total_qty)} ໜ່ວຍ • {p.count} ບິນ
                    </p>
                  </div>

                  {/* Primary metric (highlighted by sort) */}
                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold text-primary">
                      {sortBy === "revenue"
                        ? formatCurrency(p.total_revenue)
                        : `${formatNumber(p.total_qty)} ໜ່ວຍ`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {sortBy === "revenue"
                        ? `${formatNumber(p.total_qty)} ໜ່ວຍ`
                        : formatCurrency(p.total_revenue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
