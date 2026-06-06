"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, User, MapPin, Package, Truck, CheckCircle2, XCircle, Receipt, ExternalLink, Clock, Printer, ThumbsUp, ThumbsDown, BadgeCheck, Banknote } from "lucide-react";
import { toast } from "sonner";
import { adminOrderApi, pdfApi } from "@/api";
import { formatCurrency, formatDate, getImageUrl } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatusBadge } from "./StatusBadge";
import { OrderTimeline } from "./OrderTimeline";

interface CustomerOrder {
  sale_item_id: number;
  sale_bill_number: string;
  status_bill_id: number;
  payment_status_id: number;
  grand_total_price: number;
  total_bill: number;
  vat_id: number;
  bill_discount_price: number;
  netsale_values: number;
  add_date: string;
  payment_date?: string;
  payment_description?: string;
  payment_slip?: string;
  cancel_reason?: string | null;
  refund_status?: string | null;
  refund_bank_name?: string | null;
  refund_account_number?: string | null;
  refund_account_name?: string | null;
  customer?: { customer_id: number; first_name: string; last_name: string; phone_number: string };
  paymentType?: { payment_type_name: string };
  details: Array<{
    sale_item_detail_id: number;
    quantity: number;
    unit_price: number;
    discount_amount: number;
    total_price: number;
    product: { item_name: string; item_code: string; image?: string };
  }>;
}

interface OrderDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: CustomerOrder | null;
  isLoading?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export function OrderDetailDialog({
  open,
  onOpenChange,
  order,
  isLoading,
  onConfirm,
  onCancel,
}: OrderDetailDialogProps) {
  const queryClient = useQueryClient();

  const shipMutation = useMutation({
    mutationFn: () => adminOrderApi.ship(order!.sale_item_id),
    onSuccess: () => {
      toast.success("ອັບເດດການສົ່ງສຳເລັດ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      onOpenChange(false);
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-order-detail"] });
    },
  });

  const deliverMutation = useMutation({
    mutationFn: () => adminOrderApi.deliver(order!.sale_item_id),
    onSuccess: () => {
      toast.success("ສຳເລັດການຈັດສົ່ງ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      onOpenChange(false);
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-order-detail"] });
    },
  });

  const approveCancelMut = useMutation({
    mutationFn: () => adminOrderApi.approveCancel(order!.sale_item_id),
    onSuccess: () => {
      toast.success("ອະນຸຍາດຍົກເລີກ — ລໍຖ້າໂອນຄືນ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      queryClient.invalidateQueries({ queryKey: ["customer-order-detail"] });
      onOpenChange(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const rejectCancelMut = useMutation({
    mutationFn: () => adminOrderApi.rejectCancel(order!.sale_item_id),
    onSuccess: () => {
      toast.success("ປະຕິເສດ — Order ກັບຄືນສະຖານະເດີມ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      queryClient.invalidateQueries({ queryKey: ["customer-order-detail"] });
      onOpenChange(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const markRefundedMut = useMutation({
    mutationFn: () => adminOrderApi.markRefunded(order!.sale_item_id),
    onSuccess: () => {
      toast.success("ບັນທຶກການໂອນຄືນສຳເລັດ");
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      queryClient.invalidateQueries({ queryKey: ["customer-orders-stats"] });
      queryClient.invalidateQueries({ queryKey: ["customer-order-detail"] });
      onOpenChange(false);
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  if (!order && !isLoading) return null;

  if (isLoading || !order) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="sr-only">ກຳລັງໂຫຼດຂໍ້ມູນ</DialogTitle>
          </DialogHeader>
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Parse shipping address from payment_description
  const desc = order.payment_description || "";
  const shippingMatch = desc.match(/\[ສົ່ງເຖິງ\]\n([\s\S]*?)(\n\n|$)/);
  const shippingAddress = shippingMatch ? shippingMatch[1].trim() : null;
  const notes = shippingAddress
    ? desc.replace(/\[ສົ່ງເຖິງ\]\n[\s\S]*?(\n\n|$)/, "").trim()
    : desc;

  const customerName = order.customer
    ? `${order.customer.first_name} ${order.customer.last_name}`
    : "ລູກຄ້າທົ່ວໄປ";
  const initials = order.customer
    ? `${order.customer.first_name[0]}${order.customer.last_name[0]}`.toUpperCase()
    : "G";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DialogTitle className="text-lg">{order.sale_bill_number}</DialogTitle>
              <StatusBadge status={order.status_bill_id} />
            </div>
            <Button size="sm" variant="outline"
              onClick={() => pdfApi.openPdf(pdfApi.orderInvoice(order.sale_item_id))}>
              <Printer className="h-3 w-3 mr-1" /> PDF
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {formatDate(order.add_date, "datetime")}
          </p>
        </DialogHeader>

        <div className="space-y-5">
          {/* Timeline */}
          <OrderTimeline
            statusBillId={order.status_bill_id}
            addDate={order.add_date}
            paymentDate={order.payment_date}
          />

          <Separator />

          {/* Customer info */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <User className="h-4 w-4 text-muted-foreground" />
              ຂໍ້ມູນລູກຄ້າ
            </h3>
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{customerName}</p>
                {order.customer?.phone_number && (
                  <p className="text-sm text-muted-foreground">{order.customer.phone_number}</p>
                )}
              </div>
            </div>
          </div>

          {/* Shipping address */}
          {shippingAddress && (
            <div>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                ທີ່ຢູ່ຈັດສົ່ງ
              </h3>
              <p className="rounded-lg border bg-muted/30 px-3 py-2 text-sm">{shippingAddress}</p>
            </div>
          )}

          {/* Notes */}
          {notes && (
            <div className="rounded-lg border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
              {notes}
            </div>
          )}

          {/* Payment Slip */}
          {order.payment_slip ? (
            <div>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <Receipt className="h-4 w-4 text-muted-foreground" />
                ສະລິບການໂອນ
              </h3>
              <div className="relative overflow-hidden rounded-lg border">
                <img
                  src={`${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "")}/uploads/slips/${order.payment_slip}`}
                  alt="payment slip"
                  className="w-full max-h-64 object-contain bg-muted/20"
                />
                <a
                  href={`${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "")}/uploads/slips/${order.payment_slip}`}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-background/80 px-2 py-1 text-xs font-medium shadow backdrop-blur-sm hover:bg-background"
                >
                  <ExternalLink className="h-3 w-3" />
                  ເບິ່ງຮູບເຕັມ
                </a>
              </div>
            </div>
          ) : (order.status_bill_id === 1) ? (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-3 py-2 text-sm text-yellow-700">
              ⚠ ລູກຄ້າຍັງບໍ່ໄດ້ສົ່ງສະລິບການຊຳລະ
            </div>
          ) : null}

          <Separator />

          {/* Order items */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Package className="h-4 w-4 text-muted-foreground" />
              ສິນຄ້າທີ່ສັ່ງ ({order.details?.length || 0} ລາຍການ)
            </h3>
            <div className="rounded-lg border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/40">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-muted-foreground">ສິນຄ້າ</th>
                    <th className="px-3 py-2 text-right font-medium text-muted-foreground">ຈຳນວນ</th>
                    <th className="px-3 py-2 text-right font-medium text-muted-foreground">ລາຄາ/ໜ່ວຍ</th>
                    <th className="px-3 py-2 text-right font-medium text-muted-foreground">ລວມ</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {order.details?.map((d) => (
                    <tr key={d.sale_item_detail_id}>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          {d.product?.image && (
                            <img
                              src={getImageUrl(d.product.image, "products")}
                              alt={d.product.item_name}
                              className="h-8 w-8 rounded object-cover"
                            />
                          )}
                          <span>{d.product?.item_name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right">{d.quantity}</td>
                      <td className="px-3 py-2 text-right">{formatCurrency(d.unit_price)}</td>
                      <td className="px-3 py-2 text-right font-medium">{formatCurrency(d.total_price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals */}
          <div className="rounded-lg border bg-muted/20 p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">ລວມ</span>
              <span>{formatCurrency(order.total_bill)}</span>
            </div>
            {parseFloat(String(order.bill_discount_price)) > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">ສ່ວນຫຼຸດ</span>
                <span className="text-red-500">- {formatCurrency(order.bill_discount_price)}</span>
              </div>
            )}
            {parseFloat(String(order.vat_id)) > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">VAT ({order.vat_id}%)</span>
                <span>{formatCurrency(parseFloat(String(order.total_bill)) * parseFloat(String(order.vat_id)) / 100)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-semibold">
              <span>ລວມສຸດທິ</span>
              <span className="text-lg text-primary">{formatCurrency(order.grand_total_price)}</span>
            </div>
            {order.paymentType && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">ວິທີຊຳລະ</span>
                <span>{order.paymentType.payment_type_name}</span>
              </div>
            )}
          </div>

          {/* Cancellation request info */}
          {order.status_bill_id === 5 && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-red-700">
                <XCircle className="h-4 w-4" />
                ລູກຄ້າຂໍຍົກເລີກ
              </h3>
              {order.cancel_reason && (
                <p className="text-sm text-red-600">ເຫດຜົນ: {order.cancel_reason}</p>
              )}
              {(order.refund_bank_name || order.refund_account_number) && (
                <div className="rounded-md border border-red-200 bg-white p-3 space-y-1">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <Banknote className="h-3.5 w-3.5" />
                    ບັນຊີສຳລັບໂອນຄືນ
                  </p>
                  <div className="grid grid-cols-3 gap-1 text-sm">
                    <span className="text-muted-foreground text-xs">ທະນາຄານ</span>
                    <span className="col-span-2 font-semibold">{order.refund_bank_name}</span>
                    <span className="text-muted-foreground text-xs">ເລກບັນຊີ</span>
                    <span className="col-span-2 font-mono font-semibold">{order.refund_account_number}</span>
                    <span className="text-muted-foreground text-xs">ຊື່ບັນຊີ</span>
                    <span className="col-span-2 font-semibold">{order.refund_account_name}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Refund pending — show bank info + mark refunded */}
          {order.status_bill_id === 0 && order.refund_status === "pending" && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-blue-700">
                <Banknote className="h-4 w-4" />
                ລໍຖ້າໂອນຄືນ
              </h3>
              {(order.refund_bank_name || order.refund_account_number) && (
                <div className="grid grid-cols-3 gap-1 text-sm">
                  <span className="text-muted-foreground text-xs">ທະນາຄານ</span>
                  <span className="col-span-2 font-semibold">{order.refund_bank_name}</span>
                  <span className="text-muted-foreground text-xs">ເລກບັນຊີ</span>
                  <span className="col-span-2 font-mono font-semibold text-blue-700">{order.refund_account_number}</span>
                  <span className="text-muted-foreground text-xs">ຊື່ບັນຊີ</span>
                  <span className="col-span-2 font-semibold">{order.refund_account_name}</span>
                </div>
              )}
              <Button
                size="sm"
                className="w-full bg-blue-600 hover:bg-blue-700"
                disabled={markRefundedMut.isPending}
                onClick={() => markRefundedMut.mutate()}
              >
                {markRefundedMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <BadgeCheck className="h-4 w-4" />}
                ໂອນຄືນແລ້ວ
              </Button>
            </div>
          )}

          {order.status_bill_id === 0 && order.refund_status === "done" && (
            <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
              ✅ ໂອນເງິນຄືນໃຫ້ລູກຄ້າສຳເລັດແລ້ວ
            </div>
          )}

          {/* Action buttons */}
          {(order.status_bill_id === 5 || (order.status_bill_id !== 0 && order.status_bill_id !== 4 && order.status_bill_id !== 5)) && (
            <div className="flex flex-wrap gap-2 pt-1">
              {order.status_bill_id === 5 && (
                <>
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    disabled={approveCancelMut.isPending}
                    onClick={() => approveCancelMut.mutate()}
                  >
                    {approveCancelMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ThumbsUp className="h-4 w-4" />}
                    ອະນຸຍາດຍົກເລີກ
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    disabled={rejectCancelMut.isPending}
                    onClick={() => rejectCancelMut.mutate()}
                  >
                    {rejectCancelMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ThumbsDown className="h-4 w-4" />}
                    ປະຕິເສດ
                  </Button>
                </>
              )}
              {order.status_bill_id === 1 && (
                <>
                  <Button className="flex-1" onClick={onConfirm}>
                    <CheckCircle2 className="h-4 w-4" />
                    ຢືນຢັນຄຳສັ່ງ
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={onCancel}>
                    <XCircle className="h-4 w-4" />
                    ຍົກເລີກ
                  </Button>
                </>
              )}
              {order.status_bill_id === 2 && (
                <>
                  <Button
                    className="flex-1"
                    onClick={() => shipMutation.mutate()}
                    disabled={shipMutation.isPending}
                  >
                    {shipMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Truck className="h-4 w-4" />
                    )}
                    ສົ່ງສິນຄ້າ
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={onCancel}>
                    <XCircle className="h-4 w-4" />
                    ຍົກເລີກ
                  </Button>
                </>
              )}
              {order.status_bill_id === 3 && (
                <>
                  <Button
                    className="flex-1"
                    onClick={() => deliverMutation.mutate()}
                    disabled={deliverMutation.isPending}
                  >
                    {deliverMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    ສຳເລັດການຈັດສົ່ງ
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={onCancel}>
                    <XCircle className="h-4 w-4" />
                    ຍົກເລີກ
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
