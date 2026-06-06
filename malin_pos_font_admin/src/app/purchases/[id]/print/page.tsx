"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { purchaseApi } from "@/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Purchase } from "@/types/purchase";

export default function PrintPurchasePage() {
  const { id } = useParams<{ id: string }>();

  const { data: po, isLoading } = useQuery<Purchase>({
    queryKey: ["purchase-print", id],
    queryFn: () => purchaseApi.getById(Number(id)).then((r) => r.data.data),
  });

  useEffect(() => {
    if (po && window.self === window.top) {
      const timer = setTimeout(() => window.print(), 500);
      return () => clearTimeout(timer);
    }
  }, [po]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!po) return null;

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { margin: 0; padding: 0; }
        }
        body { font-family: 'Noto Sans Lao', 'Arial', sans-serif; font-size: 13px; }
      `}</style>

      {/* Print controls */}
      <div className="no-print fixed top-4 right-4 flex gap-2 z-50">
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-blue-600 text-white rounded text-sm"
        >
          🖨 ພິມ
        </button>
        <button
          onClick={() => window.close()}
          className="px-4 py-2 bg-gray-200 rounded text-sm"
        >
          ປິດ
        </button>
      </div>

      <div className="max-w-[800px] mx-auto p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-lg font-bold uppercase">ໃບສັ່ງຊື້ສິນຄ້າ</h2>
          <h3 className="text-base font-bold">PURCHASE ORDER</h3>
        </div>

        {/* PO info */}
        <div className="grid grid-cols-2 gap-6 mb-5 text-sm">
          <div className="space-y-1">
            <p><strong>ເລກ PO:</strong> {po.po_number || po.purchase_bill}</p>
            <p><strong>ວັນທີ:</strong> {po.order_date ? formatDate(po.order_date, "long") : formatDate(po.created_at, "long")}</p>
            {po.expected_date && (
              <p><strong>ວັນທີຄາດ:</strong> {formatDate(po.expected_date, "long")}</p>
            )}
            <p><strong>ສະຖານະ:</strong> {po.status?.toUpperCase()}</p>
          </div>
          <div className="space-y-1">
            <p><strong>ຜູ້ສະໜອງ:</strong> {po.supplier?.supplier_name ?? "—"}</p>
            {po.supplier?.phone && <p><strong>ໂທ:</strong> {po.supplier.phone}</p>}
            <p><strong>ຄັງ:</strong> {po.warehouse?.warehouse_name ?? "—"}</p>
            {po.reference_no && <p><strong>ເລກອ້າງອີງ:</strong> {po.reference_no}</p>}
          </div>
        </div>

        {/* Items table */}
        <table className="w-full border-collapse text-sm mb-5">
          <thead>
            <tr className="border border-black bg-gray-100">
              <th className="border border-black px-2 py-1 text-left">#</th>
              <th className="border border-black px-2 py-1 text-left">ສິນຄ້າ</th>
              <th className="border border-black px-2 py-1 text-center">ຫນ່ວຍ</th>
              <th className="border border-black px-2 py-1 text-right">ຈຳນວນ</th>
              <th className="border border-black px-2 py-1 text-right">ລາຄາ/ໜ່ວຍ</th>
              <th className="border border-black px-2 py-1 text-right">ສ່ວນຫລຸດ</th>
              <th className="border border-black px-2 py-1 text-right">ລວມ</th>
            </tr>
          </thead>
          <tbody>
            {(po.details ?? []).map((d, i) => (
              <tr key={d.purchase_detail_id} className="border border-black">
                <td className="border border-black px-2 py-1">{i + 1}</td>
                <td className="border border-black px-2 py-1">{d.product?.item_product_name ?? `ID:${d.item_product_id}`}</td>
                <td className="border border-black px-2 py-1 text-center">{d.packType?.pack_type_name ?? "—"}</td>
                <td className="border border-black px-2 py-1 text-right">{d.quantity_ordered}</td>
                <td className="border border-black px-2 py-1 text-right">{formatCurrency(d.unit_cost)}</td>
                <td className="border border-black px-2 py-1 text-right">{d.discount_amount ? formatCurrency(d.discount_amount) : "—"}</td>
                <td className="border border-black px-2 py-1 text-right font-medium">{formatCurrency(d.total_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <table className="text-sm">
            <tbody>
              <tr>
                <td className="pr-6 py-0.5 text-gray-500">ລວມກ່ອນຫັກ</td>
                <td className="text-right">{formatCurrency(po.sub_total ?? 0)}</td>
              </tr>
              {(po.discount_amount ?? 0) > 0 && (
                <tr>
                  <td className="pr-6 py-0.5 text-gray-500">ສ່ວນຫລຸດ</td>
                  <td className="text-right text-red-600">-{formatCurrency(po.discount_amount)}</td>
                </tr>
              )}
              {(po.vat_amount ?? 0) > 0 && (
                <tr>
                  <td className="pr-6 py-0.5 text-gray-500">VAT ({po.vat_percent}%)</td>
                  <td className="text-right">{formatCurrency(po.vat_amount)}</td>
                </tr>
              )}
              <tr className="border-t font-bold text-base">
                <td className="pr-6 py-1">ລວມທັງໝົດ</td>
                <td className="text-right">{formatCurrency(po.grand_total ?? 0)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Terms / notes */}
        {(po.notes || po.terms) && (
          <div className="mt-5 text-sm border-t pt-3">
            {po.notes && <p><strong>ໝາຍເຫດ:</strong> {po.notes}</p>}
            {po.terms && <p className="mt-1"><strong>ເງື່ອນໄຂ:</strong> {po.terms}</p>}
          </div>
        )}

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-12 mt-10 text-center text-sm">
          <div>
            <p className="mb-10">ຜູ້ສ້າງ</p>
            <div className="border-t border-black w-40 mx-auto" />
            <p className="mt-1">ລາຍເຊັນ</p>
          </div>
          <div>
            <p className="mb-10">ຜູ້ອະນຸມັດ</p>
            <div className="border-t border-black w-40 mx-auto" />
            <p className="mt-1">ລາຍເຊັນ</p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-xs text-center text-gray-400">
          ພິມວັນທີ: {formatDate(new Date(), "datetime")}
        </div>
      </div>
    </>
  );
}
