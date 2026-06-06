"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { purchaseApi } from "@/api";
import { PurchaseForm } from "@/components/purchase/PurchaseForm";

export default function EditPurchasePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["purchase", id],
    queryFn: () => purchaseApi.getById(Number(id)).then((r) => r.data.data),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        ບໍ່ພົບຂໍ້ມູນໃບສັ່ງຊື້
      </div>
    );
  }

  if (data.status !== "draft") {
    router.replace(`/purchases/${id}`);
    return null;
  }

  return <PurchaseForm mode="edit" initialData={data} />;
}
