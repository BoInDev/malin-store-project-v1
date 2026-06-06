"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Construction } from "lucide-react";

interface ComingSoonProps {
  title: string;
  description?: string;
}

export function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <Construction className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="mb-2 text-xl font-semibold">ໜ້ານີ້ກຳລັງພັດທະນາ</h2>
          <p className="max-w-md text-sm text-muted-foreground">
            ໜ້ານີ້ຍັງບໍ່ສຳເລັດ — ຈະພັດທະນາໃນຂັ້ນຕອນຕໍ່ໄປ
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
