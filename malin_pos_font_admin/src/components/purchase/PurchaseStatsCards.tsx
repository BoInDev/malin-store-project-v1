"use client";

import { ShoppingCart, Clock, CheckCircle, Package, Archive, XCircle, TrendingUp, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { PurchaseStats } from "@/types/purchase";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  sub?: string;
}

function StatCard({ label, value, icon, color, sub }: StatCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground truncate">{label}</p>
          <p className="text-xl font-bold leading-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground truncate">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

interface PurchaseStatsCardsProps {
  stats: PurchaseStats;
}

export function PurchaseStatsCards({ stats }: PurchaseStatsCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-3">
      <StatCard
        label="ທັງໝົດ"
        value={stats.total}
        icon={<ShoppingCart className="w-5 h-5 text-white" />}
        color="bg-blue-500"
      />
      <StatCard
        label="ລໍຖ້າອະນຸມັດ"
        value={stats.pending}
        icon={<Clock className="w-5 h-5 text-white" />}
        color="bg-yellow-500"
      />
      <StatCard
        label="ອະນຸມັດ / ສັ່ງ"
        value={stats.approved + stats.ordered}
        icon={<CheckCircle className="w-5 h-5 text-white" />}
        color="bg-indigo-500"
      />
      <StatCard
        label="ຮັບສິນຄ້າ"
        value={stats.received + stats.partial}
        icon={<Package className="w-5 h-5 text-white" />}
        color="bg-green-500"
      />
      <StatCard
        label="ປິດ"
        value={stats.closed}
        icon={<Archive className="w-5 h-5 text-white" />}
        color="bg-gray-500"
      />
      <StatCard
        label="ຍົກເລີກ"
        value={stats.cancelled}
        icon={<XCircle className="w-5 h-5 text-white" />}
        color="bg-red-500"
      />
      <StatCard
        label="ມູນຄ່າລວມ"
        value={formatCurrency(stats.total_grand)}
        icon={<TrendingUp className="w-5 h-5 text-white" />}
        color="bg-purple-500"
      />
      <StatCard
        label="ຍັງຄ້າງ"
        value={formatCurrency(stats.total_balance)}
        icon={<Wallet className="w-5 h-5 text-white" />}
        color="bg-orange-500"
        sub={`ຈ່າຍແລ້ວ ${formatCurrency(stats.total_paid)}`}
      />
    </div>
  );
}
