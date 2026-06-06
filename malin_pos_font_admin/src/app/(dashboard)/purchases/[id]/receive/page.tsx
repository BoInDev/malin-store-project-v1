"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, Package, Loader2, Save, AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { purchaseApi, warehouseApi } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Purchase, ReceiveItemInput } from "@/types/purchase";

interface ReceiveRow extends ReceiveItemInput {
  product_name: string;
  quantity_ordered: number;
  quantity_already_received: number;
  max_receive: number;
}

export default function ReceivePurchasePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [warehouseId, setWarehouseId] = useState<number | null>(null);
  const [receivedDate, setReceivedDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [rows, setRows] = useState<ReceiveRow[]>([]);
  const [initialized, setInitialized] = useState(false);

  const { data: po, isLoading } = useQuery<Purchase>({
    queryKey: ["purchase", id],
    queryFn: () => purchaseApi.getById(Number(id)).then((r) => r.data.data),
  });

  useEffect(() => {
    if (!initialized && po?.details) {
      const initRows: ReceiveRow[] = po.details.map((d) => ({
        po_detail_id: d.purchase_detail_id,
        item_product_id: d.item_product_id,
        quantity_received: Math.max(0, d.quantity_ordered - d.quantity_received),
        unit_cost: d.unit_cost,
        expiry_date: undefined,
        production_date: undefined,
        batch_number: undefined,
        notes: undefined,
        product_name: d.product?.item_product_name ?? d.product?.item_name ?? `ID:${d.item_product_id}`,
        quantity_ordered: d.quantity_ordered,
        quantity_already_received: d.quantity_received,
        max_receive: Math.max(0, d.quantity_ordered - d.quantity_received),
      }));
      setRows(initRows);
      if (po.warehouse_id) setWarehouseId(po.warehouse_id);
      setInitialized(true);
    }
  }, [po, initialized]);

  const { data: warehouses } = useQuery({
    queryKey: ["warehouses-all"],
    queryFn: () => warehouseApi.getAll().then((r) => r.data.data ?? []),
  });

  const updateRow = (idx: number, field: keyof ReceiveRow, value: any) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  };

  const receiveMutation = useMutation({
    mutationFn: () => {
      if (!warehouseId) throw new Error("ກາລຸນາເລືອກຄັງສິນຄ້າ");
      const items = rows
        .filter((r) => r.quantity_received > 0)
        .map(({ product_name, quantity_ordered, quantity_already_received, max_receive, ...item }) => item);
      if (items.length === 0) throw new Error("ກາລຸນາລະບຸຈຳນວນສິນຄ້າທີ່ຮັບ");
      return purchaseApi.receive(Number(id), {
        warehouse_id: warehouseId,
        received_date: receivedDate,
        notes: notes || null,
        items,
      });
    },
    onSuccess: () => {
      toast.success("ຮັບສິນຄ້າເຂົ້າຄັງສຳເລັດ");
      queryClient.invalidateQueries({ queryKey: ["purchase", id] });
      router.push(`/purchases/${id}`);
    },
    onError: (e: any) => toast.error(e?.message || e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!po) return <div className="text-center py-12 text-muted-foreground">ບໍ່ພົບຂໍ້ມູນ</div>;

  if (po.status !== "ordered" && po.status !== "partial") {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-1" /> ກັບຄືນ
        </Button>
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            ໃບສັ່ງຊື້ນີ້ (ສະຖານະ: {po.status}) ບໍ່ສາມາດຮັບສິນຄ້າໄດ້ ກະລຸນາໄປໜ້າ ordered ກ່ອນ.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const totalReceiving = rows.reduce((s, r) => s + (r.quantity_received * r.unit_cost), 0);

  return (
    <div className="space-y-5">
      {/* Back + title */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <Package className="h-5 w-5 text-green-600" />
            ຮັບສິນຄ້າເຂົ້າຄັງ
          </h1>
          <p className="text-sm text-muted-foreground">
            {po.po_number} • {po.supplier?.supplier_name ?? "—"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Items table */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">ລາຍການທີ່ຮັບ</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 text-xs text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 text-left">ສິນຄ້າ</th>
                      <th className="px-3 py-2 text-right">ສັ່ງ</th>
                      <th className="px-3 py-2 text-right">ຮັບແລ້ວ</th>
                      <th className="px-3 py-2 text-right">ຮັບຄັ້ງນີ້ *</th>
                      <th className="px-3 py-2 text-right">ລາຄາ</th>
                      <th className="px-3 py-2">ວ.ໝົດ</th>
                      <th className="px-3 py-2">Batch</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, idx) => (
                      <tr key={row.po_detail_id} className="border-t">
                        <td className="px-3 py-2">
                          <p className="font-medium">{row.product_name}</p>
                        </td>
                        <td className="px-3 py-2 text-right">{row.quantity_ordered}</td>
                        <td className="px-3 py-2 text-right text-muted-foreground">{row.quantity_already_received}</td>
                        <td className="px-3 py-2 text-right">
                          <Input
                            type="number"
                            min={0}
                            max={row.max_receive}
                            step="any"
                            className="h-8 w-20 text-right"
                            value={row.quantity_received}
                            onWheel={(e) => e.currentTarget.blur()}
                            onChange={(e) => updateRow(idx, "quantity_received", parseFloat(e.target.value) || 0)}
                          />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <Input
                            type="number"
                            min={0}
                            step="any"
                            className="h-8 w-24 text-right"
                            value={row.unit_cost}
                            onWheel={(e) => e.currentTarget.blur()}
                            onChange={(e) => updateRow(idx, "unit_cost", parseFloat(e.target.value) || 0)}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            type="date"
                            className="h-8 w-32"
                            value={row.expiry_date ?? ""}
                            onChange={(e) => updateRow(idx, "expiry_date", e.target.value || undefined)}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            type="text"
                            className="h-8 w-24"
                            placeholder="Batch..."
                            value={row.batch_number ?? ""}
                            onChange={(e) => updateRow(idx, "batch_number", e.target.value || undefined)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: GRN info */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">ຂໍ້ມູນການຮັບ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs">ຄັງທີ່ຮັບເຂົ້າ *</Label>
                <Select
                  value={warehouseId ? String(warehouseId) : ""}
                  onValueChange={(v) => setWarehouseId(v ? parseInt(v) : null)}
                >
                  <SelectTrigger className="h-9 mt-1">
                    <SelectValue placeholder="ເລືອກຄັງ" />
                  </SelectTrigger>
                  <SelectContent>
                    {(warehouses ?? []).map((w: any) => (
                      <SelectItem key={w.warehouse_id} value={String(w.warehouse_id)}>
                        {w.warehouse_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">ວັນທີຮັບ</Label>
                <Input
                  type="date"
                  className="h-9 mt-1"
                  value={receivedDate}
                  onChange={(e) => setReceivedDate(e.target.value)}
                />
              </div>

              <div>
                <Label className="text-xs">ໝາຍເຫດ</Label>
                <Textarea
                  className="mt-1 h-16 resize-none text-sm"
                  placeholder="ໝາຍເຫດ..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="border-t pt-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">ລາຍການທີ່ຮັບ</span>
                  <span>{rows.filter((r) => r.quantity_received > 0).length} / {rows.length}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>ມູນຄ່າ</span>
                  <span>{formatCurrency(totalReceiving)}</span>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={() => receiveMutation.mutate()}
                disabled={receiveMutation.isPending}
              >
                {receiveMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                ຢືນຢັນຮັບສິນຄ້າ
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
