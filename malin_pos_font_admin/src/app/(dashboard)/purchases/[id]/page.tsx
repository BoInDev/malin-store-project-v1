"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, Edit2, Printer, CheckCircle, Send, Package,
  Truck, XCircle, Lock, Loader2, CreditCard, FileText,
} from "lucide-react";
import { toast } from "sonner";
import { purchaseApi } from "@/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PurchaseStatusBadge, PaymentStatusBadge } from "@/components/purchase/StatusBadge";
import { StatusTimeline } from "@/components/purchase/StatusTimeline";
import { PaymentDialog } from "@/components/purchase/PaymentDialog";
import type { Purchase } from "@/types/purchase";

export default function PurchaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: po, isLoading } = useQuery<Purchase>({
    queryKey: ["purchase", id],
    queryFn: () => purchaseApi.getById(Number(id)).then((r) => r.data.data),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["purchase", id] });

  const submitMutation = useMutation({
    mutationFn: () => purchaseApi.submit(Number(id)),
    onSuccess: () => { toast.success("ສົ່ງຂໍອະນຸມັດສຳເລັດ"); invalidate(); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const approveMutation = useMutation({
    mutationFn: () => purchaseApi.approve(Number(id)),
    onSuccess: () => { toast.success("ອະນຸມັດສຳເລັດ"); invalidate(); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const orderMutation = useMutation({
    mutationFn: () => purchaseApi.markOrdered(Number(id)),
    onSuccess: () => { toast.success("ອັບເດດ 'ສັ່ງຊື້ແລ້ວ' ສຳເລັດ"); invalidate(); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const closeMutation = useMutation({
    mutationFn: () => purchaseApi.close(Number(id)),
    onSuccess: () => { toast.success("ປິດໃບສັ່ງຊື້ສຳເລັດ"); invalidate(); },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const cancelMutation = useMutation({
    mutationFn: () => {
      const reason = window.prompt("ກາລຸນາລະບຸເຫດຜົນການຍົກເລີກ:");
      if (!reason || reason.trim().length < 3) throw new Error("ກາລຸນາລະບຸເຫດຜົນຢ່າງໜ້ອຍ 3 ຕົວ");
      return purchaseApi.cancel(Number(id), { reason });
    },
    onSuccess: () => { toast.success("ຍົກເລີກສຳເລັດ"); invalidate(); },
    onError: (e: any) => toast.error(e?.message || e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const handlePrint = () => {
    if (!po) return;
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;

    const rows = (po.details ?? []).map((d, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${d.product?.item_product_name ?? d.product?.item_name ?? `ID:${d.item_product_id}`}</td>
        <td style="text-align:center">${d.packType?.pack_type_name ?? "—"}</td>
        <td style="text-align:right">${d.quantity_ordered}</td>
        <td style="text-align:right">${Number(d.unit_cost).toLocaleString()} ກີບ</td>
        <td style="text-align:right">${d.discount_amount ? Number(d.discount_amount).toLocaleString() + " ກີບ" : "—"}</td>
        <td style="text-align:right;font-weight:600">${Number(d.total_price).toLocaleString()} ກີບ</td>
      </tr>`).join("");

    const discountRow = (po.discount_amount ?? 0) > 0
      ? `<tr><td style="color:#666">ສ່ວນຫລຸດ</td><td style="text-align:right;color:red">-${Number(po.discount_amount).toLocaleString()} ກີບ</td></tr>` : "";
    const vatRow = (po.vat_amount ?? 0) > 0
      ? `<tr><td style="color:#666">VAT (${po.vat_percent}%)</td><td style="text-align:right">${Number(po.vat_amount).toLocaleString()} ກີບ</td></tr>` : "";

    const now = new Date().toLocaleString("lo-LA");
    const orderDate = po.order_date ?? po.created_at;

    win.document.write(`<!DOCTYPE html><html lang="lo"><head>
      <meta charset="utf-8">
      <title>PO ${po.po_number ?? po.purchase_bill}</title>
      <style>
        @page{margin:0;size:A4}
        body{font-family:'Noto Sans Lao',Arial,sans-serif;font-size:13px;padding:20mm 18mm;box-sizing:border-box}
        h2,h3{text-align:center;margin:4px 0}
        .info{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:16px 0;font-size:13px}
        table{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px}
        th,td{border:1px solid #000;padding:4px 8px}
        th{background:#f0f0f0}
        .totals{float:right}
        .totals table{border:none}
        .totals td{border:none;padding:2px 8px}
        .grand td{border-top:2px solid #000;font-weight:bold;font-size:15px}
        .sigs{display:grid;grid-template-columns:1fr 1fr;gap:80px;margin-top:60px;text-align:center}
        .sig-line{border-top:1px solid #000;width:160px;margin:4px auto 0}
        .footer{text-align:center;color:#999;font-size:11px;margin-top:20px}
      </style>
    </head><body>
      <h2>ໃບສັ່ງຊື້ສິນຄ້າ</h2>
      <h3>PURCHASE ORDER</h3>
      <div class="info">
        <div>
          <p><strong>ເລກ PO:</strong> ${po.po_number ?? po.purchase_bill}</p>
          <p><strong>ວັນທີ:</strong> ${new Date(orderDate).toLocaleDateString("lo-LA")}</p>
          ${po.expected_date ? `<p><strong>ວັນທີຄາດ:</strong> ${new Date(po.expected_date).toLocaleDateString("lo-LA")}</p>` : ""}
          <p><strong>ສະຖານະ:</strong> ${(po.status ?? "").toUpperCase()}</p>
        </div>
        <div>
          <p><strong>ຜູ້ສະໜອງ:</strong> ${po.supplier?.supplier_name ?? "—"}</p>
          ${po.supplier?.phone ? `<p><strong>ໂທ:</strong> ${po.supplier.phone}</p>` : ""}
          <p><strong>ຄັງ:</strong> ${po.warehouse?.warehouse_name ?? "—"}</p>
          ${po.reference_no ? `<p><strong>ອ້າງອີງ:</strong> ${po.reference_no}</p>` : ""}
        </div>
      </div>
      <table>
        <thead><tr>
          <th>#</th><th>ສິນຄ້າ</th><th>ໜ່ວຍ</th><th>ຈຳນວນ</th>
          <th>ລາຄາ/ໜ່ວຍ</th><th>ສ່ວນຫລຸດ</th><th>ລວມ</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="totals">
        <table>
          <tr><td style="color:#666">ລວມກ່ອນຫັກ</td><td style="text-align:right">${Number(po.sub_total ?? 0).toLocaleString()} ກີບ</td></tr>
          ${discountRow}${vatRow}
          <tr class="grand"><td>ລວມທັງໝົດ</td><td style="text-align:right">${Number(po.grand_total ?? 0).toLocaleString()} ກີບ</td></tr>
        </table>
      </div>
      <div style="clear:both"></div>
      ${po.notes ? `<p style="margin-top:12px;font-size:12px"><strong>ໝາຍເຫດ:</strong> ${po.notes}</p>` : ""}
      <div class="sigs">
        <div><p>ຜູ້ສ້າງ</p><div class="sig-line"></div><p style="margin-top:4px">ລາຍເຊັນ</p></div>
        <div><p>ຜູ້ອະນຸມັດ</p><div class="sig-line"></div><p style="margin-top:4px">ລາຍເຊັນ</p></div>
      </div>
      <div class="footer">ພິມວັນທີ: ${now}</div>
      <script>window.onload=()=>{window.print();window.onafterprint=()=>window.close();}</script>
    </body></html>`);
    win.document.close();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!po) {
    return <div className="text-center py-12 text-muted-foreground">ບໍ່ພົບຂໍ້ມູນ</div>;
  }

  const canEdit = po.status === "draft";
  const canSubmit = po.status === "draft";
  const canApprove = po.status === "pending";
  const canOrder = po.status === "approved";
  const canReceive = po.status === "ordered" || po.status === "partial";
  const canClose = po.status === "received";
  const canCancel = !["received", "closed", "cancelled"].includes(po.status);
  const canPay = !["draft", "closed", "cancelled"].includes(po.status);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold font-mono">{po.po_number || po.purchase_bill}</h1>
              <PurchaseStatusBadge status={po.status} />
              {po.payment_status && <PaymentStatusBadge status={po.payment_status} />}
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">
              {po.supplier?.supplier_name ?? "ບໍ່ລະບຸຜູ້ສະໜອງ"} •{" "}
              {formatDate(po.order_date ?? po.created_at, "datetime")}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          {canEdit && (
            <Button variant="outline" size="sm" onClick={() => router.push(`/purchases/${id}/edit`)}>
              <Edit2 className="h-4 w-4 mr-1" /> ແກ້ໄຂ
            </Button>
          )}
          {canSubmit && (
            <Button size="sm" onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending}>
              {submitMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Send className="h-4 w-4 mr-1" />}
              ສົ່ງຂໍອະນຸມັດ
            </Button>
          )}
          {canApprove && (
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => approveMutation.mutate()} disabled={approveMutation.isPending}>
              {approveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <CheckCircle className="h-4 w-4 mr-1" />}
              ອະນຸມັດ
            </Button>
          )}
          {canOrder && (
            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700" onClick={() => orderMutation.mutate()} disabled={orderMutation.isPending}>
              {orderMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Truck className="h-4 w-4 mr-1" />}
              ສັ່ງຊື້ແລ້ວ
            </Button>
          )}
          {canReceive && (
            <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => router.push(`/purchases/${id}/receive`)}>
              <Package className="h-4 w-4 mr-1" /> ຮັບສິນຄ້າ
            </Button>
          )}
          {canClose && (
            <Button size="sm" variant="outline" onClick={() => closeMutation.mutate()} disabled={closeMutation.isPending}>
              {closeMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Lock className="h-4 w-4 mr-1" />}
              ປິດ PO
            </Button>
          )}
          {canPay && (
            <PaymentDialog
              poId={Number(id)}
              balance={po.balance ?? 0}
              trigger={
                <Button size="sm" variant="outline">
                  <CreditCard className="h-4 w-4 mr-1" /> ຈ່າຍເງິນ
                </Button>
              }
            />
          )}
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-1" /> ພິມ
          </Button>
          {canCancel && (
            <Button variant="destructive" size="sm" onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isPending}>
              {cancelMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <XCircle className="h-4 w-4 mr-1" />}
              ຍົກເລີກ
            </Button>
          )}
        </div>
      </div>

      {/* Timeline */}
      <Card>
        <CardContent className="pt-4 pb-3 overflow-x-auto">
          <StatusTimeline currentStatus={po.status} logs={po.statusLogs} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Details + Items */}
        <div className="lg:col-span-2 space-y-4">
          {/* Header info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-4 w-4" /> ຂໍ້ມູນໃບສັ່ງຊື້
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 text-sm">
                <InfoRow label="ເລກ PO" value={po.po_number || po.purchase_bill} mono />
                <InfoRow label="ຜູ້ສະໜອງ" value={po.supplier?.supplier_name} />
                <InfoRow label="ຄັງສິນຄ້າ" value={po.warehouse?.warehouse_name} />
                <InfoRow label="ສາຂາ" value={po.branch?.branch_name} />
                <InfoRow label="ວັນທີສັ່ງ" value={po.order_date ? formatDate(po.order_date) : "—"} />
                <InfoRow label="ວັນທີຄາດ" value={po.expected_date ? formatDate(po.expected_date) : "—"} />
                {po.approved_by && <InfoRow label="ອະນຸມັດໂດຍ" value={po.approver ? `${po.approver.first_name} ${po.approver.last_name}` : String(po.approved_by)} />}
                {po.approved_at && <InfoRow label="ອະນຸມັດວັນທີ" value={formatDate(po.approved_at, "datetime")} />}
                {po.notes && <InfoRow label="ໝາຍເຫດ" value={po.notes} full />}
                {po.cancelled_reason && (
                  <InfoRow label="ເຫດຜົນຍົກເລີກ" value={po.cancelled_reason} full className="text-red-600" />
                )}
              </div>
            </CardContent>
          </Card>

          {/* Items table */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Package className="h-4 w-4" /> ລາຍການສິນຄ້າ ({po.details?.length ?? 0})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 text-xs text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 text-left">#</th>
                      <th className="px-3 py-2 text-left">ສິນຄ້າ</th>
                      <th className="px-3 py-2 text-right">ສັ່ງ</th>
                      <th className="px-3 py-2 text-right">ຮັບ</th>
                      <th className="px-3 py-2 text-right">ລາຄາ</th>
                      <th className="px-3 py-2 text-right">ສ່ວນຫລຸດ</th>
                      <th className="px-3 py-2 text-right">ລວມ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(po.details ?? []).map((d, i) => (
                      <tr key={d.purchase_detail_id} className="border-t">
                        <td className="px-3 py-2 text-muted-foreground">{i + 1}</td>
                        <td className="px-3 py-2">
                          <p className="font-medium">{d.product?.item_product_name ?? d.product?.item_name ?? `ID:${d.item_product_id}`}</p>
                          <p className="text-xs text-muted-foreground">{d.packType?.pack_type_name}</p>
                        </td>
                        <td className="px-3 py-2 text-right">{d.quantity_ordered}</td>
                        <td className="px-3 py-2 text-right">
                          <span className={d.quantity_received < d.quantity_ordered ? "text-orange-500" : "text-green-600"}>
                            {d.quantity_received}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right">{formatCurrency(d.unit_cost)}</td>
                        <td className="px-3 py-2 text-right text-red-500">
                          {d.discount_amount ? formatCurrency(d.discount_amount) : "—"}
                        </td>
                        <td className="px-3 py-2 text-right font-medium">{formatCurrency(d.total_price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Receipts (GRN) */}
          {(po.receipts?.length ?? 0) > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">ການຮັບສິນຄ້າ (GRN)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {po.receipts!.map((receipt) => (
                  <div key={receipt.receipt_id} className="border rounded p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold">{receipt.grn_number}</span>
                      <Badge variant="outline" className={receipt.is_partial ? "border-orange-400 text-orange-600" : "border-green-400 text-green-600"}>
                        {receipt.is_partial ? "ບາງສ່ວນ" : "ຄົບ"}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2 text-muted-foreground text-xs">
                      <span>ວັນທີ: {formatDate(receipt.received_date)}</span>
                      <span>ຮັບໂດຍ: {receipt.receiver ? `${receipt.receiver.first_name}` : "—"}</span>
                      {receipt.warehouse && <span>ຄັງ: {receipt.warehouse.warehouse_name}</span>}
                      {receipt.notes && <span>ໝາຍເຫດ: {receipt.notes}</span>}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: summary + payments */}
        <div className="space-y-4">
          {/* Financial summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">ສະຫຼຸບການເງິນ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <SummaryRow label="ລວມກ່ອນຫັກ" value={formatCurrency(po.sub_total ?? 0)} />
              {(po.discount_amount ?? 0) > 0 && (
                <SummaryRow label={`ສ່ວນຫລຸດ${po.discount_percent ? ` (${po.discount_percent}%)` : ""}`} value={`-${formatCurrency(po.discount_amount)}`} className="text-red-500" />
              )}
              {(po.vat_amount ?? 0) > 0 && (
                <SummaryRow label={`VAT (${po.vat_percent}%)`} value={formatCurrency(po.vat_amount)} />
              )}
              <Separator />
              <SummaryRow label="ລວມທັງໝົດ" value={formatCurrency(po.grand_total ?? 0)} bold />
              <SummaryRow label="ຈ່າຍແລ້ວ" value={formatCurrency(po.paid_amount ?? 0)} className="text-green-600" />
              <SummaryRow label="ຍັງຄ້າງ" value={formatCurrency(po.balance ?? 0)} className={(po.balance ?? 0) > 0 ? "text-orange-600 font-semibold" : "text-green-600"} />
            </CardContent>
          </Card>

          {/* Payments */}
          {(po.payments?.length ?? 0) > 0 && (
            <Card id="payments">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <CreditCard className="h-4 w-4" /> ການຈ່າຍເງິນ
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {po.payments!.map((p) => (
                  <div key={p.payment_id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0 last:pb-0">
                    <div>
                      <p className="font-medium">{formatCurrency(p.amount)}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(p.payment_date)} {p.payment_method && `• ${p.payment_method}`}
                      </p>
                    </div>
                    {p.reference_no && (
                      <span className="text-xs text-muted-foreground font-mono">{p.reference_no}</span>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Status logs */}
          {(po.statusLogs?.length ?? 0) > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">ປະຫວັດສະຖານະ</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {po.statusLogs!.slice().reverse().map((log) => (
                  <div key={log.log_id} className="text-xs border-b pb-2 last:border-0 last:pb-0">
                    <div className="flex items-center gap-1 flex-wrap">
                      {log.old_status && (
                        <>
                          <span className="text-muted-foreground">{log.old_status}</span>
                          <span>→</span>
                        </>
                      )}
                      <span className="font-semibold">{log.new_status}</span>
                    </div>
                    <div className="text-muted-foreground mt-0.5">
                      {log.changer ? `${log.changer.first_name} ${log.changer.last_name}` : ""}{" "}
                      {formatDate(log.created_at, "datetime")}
                    </div>
                    {log.reason && <p className="text-orange-600 mt-0.5">{log.reason}</p>}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({
  label, value, mono, full, className,
}: {
  label: string;
  value?: string | null;
  mono?: boolean;
  full?: boolean;
  className?: string;
}) {
  return (
    <div className={full ? "col-span-2 md:col-span-3" : ""}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-0.5 ${mono ? "font-mono font-medium" : ""} ${className ?? ""}`}>
        {value ?? "—"}
      </p>
    </div>
  );
}

function SummaryRow({
  label, value, bold, className,
}: {
  label: string;
  value: string;
  bold?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex justify-between ${bold ? "font-semibold text-base" : ""} ${className ?? ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
