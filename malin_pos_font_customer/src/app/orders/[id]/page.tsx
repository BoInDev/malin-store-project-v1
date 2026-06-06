"use client";

import { useEffect, useRef, useState, Fragment } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronRight,
  ArrowLeft,
  Package,
  Loader2,
  CheckCircle,
  Clock,
  CreditCard,
  XCircle,
  Truck,
  PackageCheck,
  Upload,
  ImageIcon,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { saleApi } from "@/api";
import { useAuthStore } from "@/store/auth.store";
import { formatCurrency, formatDate, getImageUrl } from "@/lib/utils";

const STATUS_MAP: Record<number, { label: string; color: string; icon: any; description: string }> = {
  0: { label: "ຍົກເລີກ",      color: "bg-red-light-6 text-red",           icon: XCircle,      description: "ຄຳສັ່ງຊື້ຖືກຍົກເລີກ" },
  1: { label: "ລໍຖ້າຢືນຢັນ",  color: "bg-yellow-light-2 text-yellow-dark", icon: Clock,        description: "Admin ກຳລັງກວດສອບ" },
  2: { label: "ຢືນຢັນແລ້ວ",   color: "bg-blue-light-5 text-blue",         icon: CheckCircle,  description: "ກຳລັງກຽມຈັດສົ່ງ" },
  3: { label: "ກຳລັງສົ່ງ",    color: "bg-purple-100 text-purple-700",     icon: Truck,        description: "ສິນຄ້າຢູ່ໃນລະຫວ່າງການຈັດສົ່ງ" },
  4: { label: "ສຳເລັດ",       color: "bg-green-light-6 text-green",       icon: PackageCheck, description: "ຈັດສົ່ງສຳເລັດແລ້ວ" },
  5: { label: "ຂໍຍົກເລີກ",    color: "bg-red-light-6 text-red",           icon: XCircle,      description: "ລໍຖ້າ Admin ກວດສອບ ແລະ ໂອນຄືນ" },
};

const SLIP_BASE = process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:5000";

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = parseInt(params.id as string);
  const { isAuthenticated } = useAuthStore();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [refundBank, setRefundBank] = useState("");
  const [refundAccount, setRefundAccount] = useState("");
  const [refundName, setRefundName] = useState("");

  useEffect(() => {
    if (!isAuthenticated) router.push("/signin");
  }, [isAuthenticated, router]);

  const { data: order, isLoading } = useQuery({
    queryKey: ["order-detail", id],
    queryFn: () => saleApi.getById(id).then((r) => r.data.data),
    enabled: !!id && isAuthenticated,
  });

  const uploadMutation = useMutation({
    mutationFn: () => saleApi.uploadSlip(id, slipFile!),
    onSuccess: () => {
      toast.success("ອັບໂຫຼດສະລິບສຳເລັດ");
      setSlipFile(null);
      setSlipPreview(null);
      qc.invalidateQueries({ queryKey: ["order-detail", id] });
      qc.invalidateQueries({ queryKey: ["my-orders"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ອັບໂຫຼດລົ້ມເຫລວ"),
  });

  const cancelMutation = useMutation({
    mutationFn: (data: { reason: string; bank_name?: string; account_number?: string; account_name?: string }) =>
      saleApi.cancel(id, data),
    onSuccess: (res) => {
      toast.success(res.data?.message || "ຍົກເລີກຄຳສັ່ງຊື້ສຳເລັດ");
      setShowCancelDialog(false);
      setCancelReason(""); setRefundBank(""); setRefundAccount(""); setRefundName("");
      qc.invalidateQueries({ queryKey: ["order-detail", id] });
      qc.invalidateQueries({ queryKey: ["my-orders"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ຍົກເລີກລົ້ມເຫລວ"),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSlipFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setSlipPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-custom py-20 text-center">
        <Package className="mx-auto h-16 w-16 text-gray-4" />
        <h2 className="mt-4 text-2xl font-bold text-dark">ບໍ່ພົບຄຳສັ່ງຊື້</h2>
        <Link href="/orders" className="btn-primary mt-6 inline-flex">
          ກັບໄປຍັງລາຍການ
        </Link>
      </div>
    );
  }

  const status = STATUS_MAP[order.status_bill_id] ?? STATUS_MAP[1];
  const StatusIcon = status.icon;

  // Parse shipping address
  const desc = order.payment_description || "";
  const shippingMatch = desc.match(/\[ສົ່ງເຖິງ\]\n([\s\S]*?)(\n\n|$)/);
  const shippingAddress = shippingMatch ? shippingMatch[1].trim() : null;
  const notes = shippingAddress
    ? desc.replace(/\[ສົ່ງເຖິງ\]\n[\s\S]*?(\n\n|$)/, "").trim()
    : desc;

  const canCancel = order.status_bill_id === 1 || order.status_bill_id === 2;
  const needsSlip = (order.status_bill_id === 1 || order.status_bill_id === 2) && !order.payment_slip;
  const isPaidCancel = canCancel && (!!order.payment_slip || order.status_bill_id === 2);

  return (
    <div className="bg-gray-1 py-8">
      <div className="container-custom">
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <Link href="/orders" className="text-dark-4 hover:text-blue">ຄຳສັ່ງຊື້</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <span className="text-dark">{order.sale_bill_number}</span>
        </nav>

        <Link
          href="/orders"
          className="mb-6 inline-flex items-center gap-2 text-sm text-dark-3 hover:text-blue"
        >
          <ArrowLeft className="h-4 w-4" />
          ກັບໄປຍັງລາຍການ
        </Link>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
          {/* Main */}
          <div className="space-y-4">
            {/* Header */}
            <div className="rounded-2xl bg-white p-6 shadow-1">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-dark">{order.sale_bill_number}</h1>
                  <p className="mt-1 text-sm text-dark-4">
                    ສັ່ງຊື້ເມື່ອ {formatDate(order.add_date, "datetime")}
                  </p>
                </div>
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <span className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium ${status.color}`}>
                    <StatusIcon className="h-4 w-4" />
                    {status.label}
                  </span>
                  <p className="text-xs text-dark-4">{status.description}</p>
                </div>
              </div>

              {/* Cancel button */}
              {canCancel && (
                <div className="mt-4 border-t border-gray-3 pt-4">
                  <button
                    onClick={() => setShowCancelDialog(true)}
                    disabled={cancelMutation.isPending}
                    className="flex items-center gap-2 rounded-md border border-red px-4 py-2 text-sm font-medium text-red hover:bg-red-light-6"
                  >
                    <XCircle className="h-4 w-4" />
                    ຍົກເລີກຄຳສັ່ງຊື້
                  </button>
                </div>
              )}

              {/* Cancellation requested status */}
              {order.status_bill_id === 5 && (
                <div className="mt-4 rounded-md border border-red/30 bg-red-light-6 p-3 text-sm">
                  <p className="font-medium text-red">ຄຳຂໍຍົກເລີກລໍຖ້າ Admin</p>
                  {order.cancel_reason && (
                    <p className="mt-1 text-dark-4">ເຫດຜົນ: {order.cancel_reason}</p>
                  )}
                </div>
              )}

              {/* Refund status */}
              {order.status_bill_id === 0 && order.refund_status && (
                <div className={`mt-4 rounded-md border p-3 text-sm ${
                  order.refund_status === "done"
                    ? "border-green/30 bg-green-light-6 text-green"
                    : "border-yellow-300 bg-yellow-50 text-yellow-700"
                }`}>
                  {order.refund_status === "done"
                    ? "✅ ໂອນເງິນຄືນສຳເລັດແລ້ວ"
                    : "⏳ ລໍຖ້າ Admin ໂອນເງິນຄືນ"}
                </div>
              )}

              {/* Cancel reason dialog */}
              {showCancelDialog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                  <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                    <h3 className="text-lg font-bold text-dark">ຍົກເລີກຄຳສັ່ງຊື້</h3>

                    {isPaidCancel ? (
                      <div className="mt-2 rounded-md bg-yellow-50 border border-yellow-200 px-3 py-2 text-sm text-yellow-700">
                        ທ່ານໄດ້ຊຳລະແລ້ວ — ຄຳຂໍຈະຖືກສົ່ງໃຫ້ Admin ກວດສອບ ແລະ ໂອນຄືນ
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-dark-4">ຄຳສັ່ງຊື້ຈະຖືກຍົກເລີກທັນທີ</p>
                    )}

                    {/* Bank info — only required for paid cancellation */}
                    {isPaidCancel && (
                      <div className="mt-4 space-y-3">
                        <p className="text-sm font-medium text-dark">ຂໍ້ມູນບັນຊີສຳລັບໂອນຄືນ</p>
                        <div>
                          <label className="text-xs text-dark-4">ທະນາຄານ *</label>
                          <select
                            value={refundBank}
                            onChange={(e) => setRefundBank(e.target.value)}
                            className="mt-1 w-full rounded-md border border-gray-3 px-3 py-2 text-sm outline-none focus:border-blue bg-white"
                          >
                            <option value="">ເລືອກທະນາຄານ</option>
                            {["BCEL", "LDB", "APB", "BIC", "MARUHAN", "LAOLAND", "ອື່ນໆ"].map((b) => (
                              <option key={b} value={b}>{b}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-dark-4">ເລກບັນຊີ *</label>
                          <input
                            type="text"
                            value={refundAccount}
                            onChange={(e) => setRefundAccount(e.target.value)}
                            placeholder="0001234567890"
                            className="mt-1 w-full rounded-md border border-gray-3 px-3 py-2 text-sm outline-none focus:border-blue"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-dark-4">ຊື່ເຈົ້າຂອງບັນຊີ *</label>
                          <input
                            type="text"
                            value={refundName}
                            onChange={(e) => setRefundName(e.target.value)}
                            placeholder="ຊື່ ນາມສະກຸນ"
                            className="mt-1 w-full rounded-md border border-gray-3 px-3 py-2 text-sm outline-none focus:border-blue"
                          />
                        </div>
                      </div>
                    )}

                    <div className="mt-4">
                      <label className="text-xs text-dark-4">ເຫດຜົນ (ຖ້າຕ້ອງການ)</label>
                      <textarea
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        placeholder="ເຫດຜົນ..."
                        rows={2}
                        className="mt-1 w-full rounded-md border border-gray-3 px-3 py-2 text-sm outline-none focus:border-blue"
                      />
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => {
                          setShowCancelDialog(false);
                          setCancelReason(""); setRefundBank(""); setRefundAccount(""); setRefundName("");
                        }}
                        className="flex-1 rounded-md border border-gray-3 py-2 text-sm font-medium text-dark hover:bg-gray-1"
                      >
                        ປິດ
                      </button>
                      <button
                        onClick={() => {
                          if (isPaidCancel && (!refundBank || !refundAccount || !refundName)) {
                            toast.error("ກະລຸນາໃສ່ຂໍ້ມູນບັນຊີໃຫ້ຄົບ");
                            return;
                          }
                          cancelMutation.mutate({
                            reason: cancelReason,
                            bank_name: refundBank || undefined,
                            account_number: refundAccount || undefined,
                            account_name: refundName || undefined,
                          });
                        }}
                        disabled={cancelMutation.isPending}
                        className="flex-1 rounded-md bg-red py-2 text-sm font-medium text-white hover:bg-red/90"
                      >
                        {cancelMutation.isPending ? (
                          <Loader2 className="mx-auto h-4 w-4 animate-spin" />
                        ) : isPaidCancel ? "ສົ່ງຄຳຂໍ" : "ຢືນຢັນຍົກເລີກ"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Slip Upload */}
            {needsSlip && (
              <div className="rounded-2xl border-2 border-dashed border-yellow-300 bg-yellow-50 p-6 shadow-1">
                <h2 className="flex items-center gap-2 text-base font-semibold text-yellow-700">
                  <Upload className="h-4 w-4" />
                  ກະລຸນາສົ່ງສະລິບການໂອນ
                </h2>
                <p className="mt-1 text-sm text-yellow-600">
                  ອັບໂຫຼດຫຼັກຖານການໂອນເງິນເພື່ອໃຫ້ admin ຢືນຢັນ
                </p>
                <div className="mt-4 space-y-3">
                  {slipPreview ? (
                    <div className="relative overflow-hidden rounded-lg border border-yellow-300">
                      <img
                        src={slipPreview}
                        alt="slip preview"
                        className="max-h-48 w-full object-contain bg-white"
                      />
                      <button
                        onClick={() => { setSlipFile(null); setSlipPreview(null); }}
                        className="absolute right-2 top-2 rounded-full bg-black/50 p-1 text-white hover:bg-black/70"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <label
                      onClick={() => fileRef.current?.click()}
                      className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-yellow-300 bg-white py-8 hover:bg-yellow-50/50"
                    >
                      <ImageIcon className="h-10 w-10 text-yellow-400" />
                      <span className="text-sm font-medium text-yellow-700">ຄລິກເພື່ອເລືອກຮູບ</span>
                      <span className="text-xs text-yellow-500">JPG, PNG ບໍ່ເກີນ 5MB</span>
                    </label>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  {slipFile && (
                    <button
                      onClick={() => uploadMutation.mutate()}
                      disabled={uploadMutation.isPending}
                      className="btn-primary w-full justify-center"
                    >
                      {uploadMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      ສົ່ງສະລິບ
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Existing Slip */}
            {order.payment_slip && (
              <div className="rounded-2xl bg-white p-6 shadow-1">
                <h2 className="flex items-center gap-2 text-base font-semibold text-dark">
                  <Upload className="h-4 w-4 text-blue" />
                  ສະລິບການໂອນ
                </h2>
                <div className="relative mt-3 overflow-hidden rounded-lg border border-gray-3">
                  <img
                    src={`${SLIP_BASE}/uploads/slips/${order.payment_slip}`}
                    alt="payment slip"
                    className="max-h-64 w-full object-contain bg-gray-1"
                  />
                  <a
                    href={`${SLIP_BASE}/uploads/slips/${order.payment_slip}`}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-xs text-white hover:bg-black/80"
                  >
                    <ExternalLink className="h-3 w-3" />
                    ເບິ່ງເຕັມ
                  </a>
                </div>
                <p className="mt-2 text-xs text-green flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  ສົ່ງສະລິບສຳເລັດ ລໍຖ້າ admin ຢືນຢັນ
                </p>
              </div>
            )}

            {/* Items */}
            <div className="rounded-2xl bg-white shadow-1">
              <div className="border-b border-gray-3 px-6 py-4">
                <h2 className="font-semibold text-dark">ສິນຄ້າທີ່ສັ່ງ ({order.details?.length || 0})</h2>
              </div>
              <div>
                {order.details?.map((d: any) => (
                  <div
                    key={d.sale_item_detail_id}
                    className="flex gap-4 border-b border-gray-3 p-4 last:border-0"
                  >
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-1">
                      {d.product?.image ? (
                        <Image
                          src={getImageUrl(d.product.image, "products")}
                          alt={d.product?.item_name || ""}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Package className="h-8 w-8 text-gray-4" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-dark line-clamp-2">
                        {d.product?.item_name || `ສິນຄ້າ #${d.item_product_id}`}
                      </p>
                      <p className="mt-1 text-sm text-dark-4">
                        {formatCurrency(d.unit_price)} × {d.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-right font-bold text-blue">
                      {formatCurrency(d.total_price)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping */}
            {shippingAddress && (
              <div className="rounded-2xl bg-white p-6 shadow-1">
                <h2 className="flex items-center gap-2 text-base font-semibold text-dark">
                  <Truck className="h-4 w-4 text-blue" />
                  ທີ່ຢູ່ຈັດສົ່ງ
                </h2>
                <p className="mt-3 text-sm text-dark-3 whitespace-pre-line">{shippingAddress}</p>
                {notes && (
                  <p className="mt-2 text-sm text-dark-4 whitespace-pre-line">{notes}</p>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <div className="rounded-2xl bg-white p-6 shadow-1">
              <h2 className="font-semibold text-dark">ສະຫຼຸບ</h2>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-dark-4">ຍອດລວມ</span>
                  <span className="font-medium text-dark">{formatCurrency(order.total_bill)}</span>
                </div>
                {parseFloat(order.bill_discount_price || 0) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-dark-4">ສ່ວນຫຼຸດ</span>
                    <span className="font-medium text-red">
                      -{formatCurrency(order.bill_discount_price)}
                    </span>
                  </div>
                )}
                {parseFloat(order.vat_id || 0) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-dark-4">VAT ({order.vat_id}%)</span>
                    <span className="font-medium text-dark">
                      {formatCurrency(parseFloat(order.total_bill) * parseFloat(order.vat_id) / 100)}
                    </span>
                  </div>
                )}
              </div>
              <div className="mt-4 flex justify-between border-t border-gray-3 pt-4">
                <span className="font-semibold text-dark">ລວມສຸດທິ</span>
                <span className="text-2xl font-bold text-blue">
                  {formatCurrency(order.grand_total_price)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-1">
              <h2 className="flex items-center gap-2 font-semibold text-dark">
                <CreditCard className="h-4 w-4 text-blue" />
                ການຊຳລະ
              </h2>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-dark-4">ປະເພດ</span>
                  <span className="font-medium text-dark">
                    {order.paymentType?.payment_type_name || "-"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-4">ສະຖານະຊຳລະ</span>
                  <span className="font-medium text-dark">
                    {order.paymentStatus?.payment_status_name || "-"}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
