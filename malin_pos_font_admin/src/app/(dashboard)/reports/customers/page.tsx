"use client";

import { useQuery } from "@tanstack/react-query";
import { Users, Star, Phone } from "lucide-react";
import { customerApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { formatNumber } from "@/lib/utils";

export default function CustomerReportPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["customers-report"],
    queryFn: () => customerApi.getAll({ limit: 999 }).then((r) => r.data.data),
  });

  const total = data?.length || 0;
  const totalPoints = (data || []).reduce((sum: number, c: any) => sum + (c.points || 0), 0);
  const topCustomers = [...(data || [])]
    .sort((a, b) => (b.points || 0) - (a.points || 0))
    .slice(0, 10);

  return (
    <div className="space-y-6">
      <PageHeader title="ລາຍງານລູກຄ້າ" description="ສະຖິຕິ ແລະ ອັນດັບລູກຄ້າ" />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">ລູກຄ້າທັງໝົດ</p>
                <p className="text-2xl font-bold">{formatNumber(total)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-100 text-yellow-600">
                <Star className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">ຄະແນນລວມທັງໝົດ</p>
                <p className="text-2xl font-bold">{formatNumber(totalPoints)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>10 ລູກຄ້າຄະແນນສູງສຸດ</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <div className="space-y-2">
              {topCustomers.map((c, i) => (
                <div key={c.customer_id} className="flex items-center gap-4 rounded-xl border p-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold ${
                      i < 3 ? "bg-yellow-100 text-yellow-700" : "bg-muted"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{c.first_name} {c.last_name}</p>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Phone className="h-3 w-3" /> {c.phone_number}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-yellow-600">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="font-semibold">{formatNumber(c.points || 0)}</span>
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