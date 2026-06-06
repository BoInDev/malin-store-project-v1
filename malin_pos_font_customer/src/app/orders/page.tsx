"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronRight,
  Package,
  Eye,
  Loader2,
  ShoppingBag,
  CheckCircle,
  Clock,
  XCircle,
  Truck,
  PackageCheck,
} from "lucide-react";
import { saleApi } from "@/api";
import { useAuthStore } from "@/store/auth.store";
import { formatCurrency, formatDate } from "@/lib/utils";

const STATUS_MAP: Record<number, { label: string; color: string; icon: any }> = {
  0: { label: "ຍົກເລີກ",         color: "bg-red-light-6 text-red",           icon: XCircle },
  1: { label: "ລໍຖ້າຢືນຢັນ",     color: "bg-yellow-light-2 text-yellow-dark", icon: Clock },
  2: { label: "ຢືນຢັນແລ້ວ",      color: "bg-blue-light-5 text-blue",         icon: CheckCircle },
  3: { label: "ກຳລັງສົ່ງ",       color: "bg-purple-100 text-purple-700",     icon: Truck },
  4: { label: "ສຳເລັດ",          color: "bg-green-light-6 text-green",       icon: PackageCheck },
};

export default function OrdersPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) router.push("/signin");
  }, [isAuthenticated, router]);

  const { data, isLoading } = useQuery({
    queryKey: ["my-orders", user?.customer_id],
    queryFn: () => saleApi.getMyOrders().then((r) => r.data.data || []),
    enabled: !!user?.customer_id,
  });

  return (
    <div className="bg-gray-1 py-8">
      <div className="container-custom">
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <span className="text-dark">ຄຳສັ່ງຊື້ຂອງຂ້ອຍ</span>
        </nav>

        <h1 className="mb-6 text-2xl font-bold text-dark md:text-3xl">ຄຳສັ່ງຊື້ຂອງຂ້ອຍ</h1>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-blue" />
          </div>
        ) : !data || data.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-1">
            <Package className="mx-auto h-16 w-16 text-gray-4" />
            <h2 className="mt-4 text-xl font-semibold text-dark">ຍັງບໍ່ມີຄຳສັ່ງຊື້</h2>
            <p className="mt-1 text-sm text-dark-4">ເລີ່ມຊື້ສິນຄ້າເພື່ອສ້າງຄຳສັ່ງຊື້ໃໝ່</p>
            <Link href="/products" className="btn-primary mt-6 inline-flex">
              <ShoppingBag className="h-4 w-4" />
              ເລີ່ມຊື້ສິນຄ້າ
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {data.map((order: any) => {
              const status = STATUS_MAP[order.status_bill_id] ?? STATUS_MAP[1];
              const StatusIcon = status.icon;
              return (
                <div
                  key={order.sale_item_id}
                  className="rounded-2xl bg-white p-6 shadow-1 transition hover:shadow-3"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold text-dark">{order.sale_bill_number}</h3>
                        <span className={`flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-medium ${status.color}`}>
                          <StatusIcon className="h-3 w-3" />
                          {status.label}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-dark-4">
                        ສັ່ງຊື້ເມື່ອ {formatDate(order.add_date, "datetime")}
                      </p>
                      <p className="mt-2 text-sm text-dark-3">
                        {order.details?.length || 0} ລາຍການ
                        {order.paymentType && (
                          <span className="ml-2 text-dark-4">· {order.paymentType.payment_type_name}</span>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 md:flex-col md:items-end">
                      <p className="text-2xl font-bold text-blue">
                        {formatCurrency(order.grand_total_price)}
                      </p>
                      <Link
                        href={`/orders/${order.sale_item_id}`}
                        className="flex items-center gap-1 text-sm font-medium text-blue hover:underline"
                      >
                        <Eye className="h-4 w-4" />
                        ເບິ່ງລາຍລະອຽດ
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
