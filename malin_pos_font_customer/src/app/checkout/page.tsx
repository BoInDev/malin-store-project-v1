"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import {
  ChevronRight,
  Loader2,
  Check,
  CreditCard,
  Banknote,
  QrCode,
  MapPin,
  Phone,
  Package,
  ShoppingBag,
  Upload,
  ImageIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart.store";
import { useAuthStore } from "@/store/auth.store";
import { saleApi } from "@/api";
import { formatCurrency, getImageUrl } from "@/lib/utils";

const schema = z.object({
  first_name: z.string().min(1, "ກະລຸນາປ້ອນຊື່"),
  last_name: z.string().min(1, "ກະລຸນາປ້ອນນາມສະກຸນ"),
  phone_number: z.string().min(1, "ກະລຸນາປ້ອນເບີໂທ"),
  address: z.string().min(1, "ກະລຸນາປ້ອນທີ່ຢູ່"),
  city: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const PAYMENT_METHODS = [
  { id: 1, label: "ເງິນສົດ (ຮັບເຄື່ອງ)", icon: Banknote, description: "ຈ່າຍເງິນເມື່ອຮັບສິນຄ້າ", needsSlip: false },
  { id: 3, label: "ໂອນທະນາຄານ", icon: CreditCard, description: "BCEL, JDB, LDB", needsSlip: true },
  { id: 4, label: "QR Code", icon: QrCode, description: "ສະແກນ QR ເພື່ອຊຳລະ", needsSlip: true },
];

const BANK_INFO = [
  { bank: "BCEL", account: "010-12345678", name: "Malin Store", qr: "/images/qr/bcel-qr.png",   color: "border-blue   bg-blue-light-5  text-blue"   },
  { bank: "JDB",  account: "020-87654321", name: "Malin Store", qr: "/images/qr/jdb-qr.png",    color: "border-green  bg-green-light-6 text-green"  },
  { bank: "LDB",  account: "030-11223344", name: "Malin Store", qr: "/images/qr/ldb-qr.png",    color: "border-yellow bg-yellow-light-2 text-yellow-dark" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const [paymentMethod, setPaymentMethod] = useState(1);
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [slipDone, setSlipDone] = useState(false);
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [qrError, setQrError] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const subtotalAmount = subtotal();
  const shipping = subtotalAmount >= 500000 ? 0 : 30000;
  const total = subtotalAmount + shipping;
  const needsSlip = PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.needsSlip ?? false;

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (!isAuthenticated) { router.push("/signin"); return; }
    if (items.length === 0 && !createdOrder) { router.push("/cart"); return; }
    if (user) reset({ first_name: user.first_name, last_name: user.last_name, phone_number: user.phone_number });
  }, [isAuthenticated, items.length, user, reset, router, createdOrder]);

  // ---- Step 1: Create order ----
  const submitMutation = useMutation({
    mutationFn: (values: FormValues) =>
      saleApi.create({
        items: items.map((i) => ({
          item_product_id: i.item_product_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
          discount_amount: 0,
        })),
        vat_id: 0,
        bill_discount_price: 0,
        payment_type_id: paymentMethod,
        shipping_address: `${values.first_name} ${values.last_name} - ${values.phone_number} - ${values.address}${values.city ? `, ${values.city}` : ""}`,
        payment_description: values.notes || "",
      }),
    onSuccess: (res) => {
      setCreatedOrder(res.data.data);
      clearCart();
      if (!needsSlip) toast.success("ສັ່ງຊື້ສຳເລັດ!");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ສັ່ງຊື້ລົ້ມເຫລວ"),
  });

  // ---- Step 2: Upload slip ----
  const slipMutation = useMutation({
    mutationFn: () => saleApi.uploadSlip(createdOrder.sale_item_id, slipFile!),
    onSuccess: () => {
      setSlipDone(true);
      toast.success("ສົ່ງສະລິບສຳເລັດ! Admin ຈະຢືນຢັນໂດຍໄວ");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ອັບໂຫຼດສະລິບລົ້ມເຫລວ"),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSlipFile(file);
    setSlipPreview(URL.createObjectURL(file));
  };

  // ============================================
  // SUCCESS SCREEN — no slip needed (cash)
  // ============================================
  if (createdOrder && !needsSlip) {
    return (
      <div className="bg-gray-1 py-16">
        <div className="container-custom">
          <div className="mx-auto max-w-md rounded-2xl bg-white p-8 text-center shadow-1">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-light-6">
              <Check className="h-10 w-10 text-green" />
            </div>
            <h1 className="mt-6 text-2xl font-bold text-dark">ສັ່ງຊື້ສຳເລັດ!</h1>
            <p className="mt-2 text-dark-4">ຂອບໃຈ ເຮົາຈະຕິດຕໍ່ຫາທ່ານໂດຍໄວ</p>
            <div className="mt-6 rounded-lg bg-gray-1 p-4 text-left text-sm">
              <div className="flex justify-between border-b border-gray-3 pb-2">
                <span className="text-dark-4">ໃບບິນ</span>
                <span className="font-bold text-dark">{createdOrder.sale_bill_number}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="text-dark-4">ລວມ</span>
                <span className="font-bold text-blue">{formatCurrency(createdOrder.grand_total_price || 0)}</span>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2">
              <Link href="/orders" className="btn-primary w-full">ເບິ່ງຄຳສັ່ງຊື້</Link>
              <Link href="/products" className="btn-outline w-full">ສືບຕໍ່ຊື້ສິນຄ້າ</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // SLIP UPLOAD SCREEN — after order created (bank/QR)
  // ============================================
  if (createdOrder && needsSlip) {
    if (slipDone) {
      return (
        <div className="bg-gray-1 py-16">
          <div className="container-custom">
            <div className="mx-auto max-w-md rounded-2xl bg-white p-8 text-center shadow-1">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-light-6">
                <Check className="h-10 w-10 text-green" />
              </div>
              <h1 className="mt-6 text-2xl font-bold text-dark">ສົ່ງສະລິບສຳເລັດ!</h1>
              <p className="mt-2 text-dark-4">Admin ຈະກວດສອບ ແລະ ຢືນຢັນຄຳສັ່ງຊື້ໃນໄວໆນີ້</p>
              <div className="mt-6 rounded-lg bg-gray-1 p-4 text-left text-sm">
                <div className="flex justify-between border-b border-gray-3 pb-2">
                  <span className="text-dark-4">ໃບບິນ</span>
                  <span className="font-bold text-dark">{createdOrder.sale_bill_number}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-dark-4">ລວມ</span>
                  <span className="font-bold text-blue">{formatCurrency(createdOrder.grand_total_price || 0)}</span>
                </div>
              </div>
              <div className="mt-6 flex flex-col gap-2">
                <Link href="/orders" className="btn-primary w-full">ເບິ່ງຄຳສັ່ງຊື້</Link>
                <Link href="/products" className="btn-outline w-full">ສືບຕໍ່ຊື້ສິນຄ້າ</Link>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-gray-1 py-16">
        <div className="container-custom">
          <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 shadow-1">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-light-5">
                <CreditCard className="h-8 w-8 text-blue" />
              </div>
              <h1 className="mt-4 text-xl font-bold text-dark">ແນບສະລິບການໂອນ</h1>
              <p className="mt-1 text-sm text-dark-4">
                ໃບບິນ <span className="font-semibold text-dark">{createdOrder.sale_bill_number}</span>
                {" "}— ລວມ <span className="font-semibold text-blue">{formatCurrency(createdOrder.grand_total_price || 0)}</span>
              </p>
            </div>

            {/* Step 1 — ເລືອກທະນາຄານ */}
            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-dark">1. ເລືອກທະນາຄານ</p>
              <div className="grid grid-cols-3 gap-2">
                {BANK_INFO.map((b) => (
                  <button
                    key={b.bank}
                    onClick={() => { setSelectedBank(b.bank); setQrError((e) => ({ ...e, [b.bank]: false })); }}
                    className={`rounded-xl border-2 py-3 text-sm font-semibold transition-all ${
                      selectedBank === b.bank
                        ? b.color + " border-current shadow-md scale-[1.03]"
                        : "border-gray-3 bg-white text-dark-3 hover:border-gray-4"
                    }`}
                  >
                    {b.bank}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2 — QR code + account info */}
            {selectedBank && (() => {
              const bank = BANK_INFO.find((b) => b.bank === selectedBank)!;
              return (
                <div className={`mt-4 rounded-xl border-2 p-4 transition-all ${bank.color}`}>
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-semibold text-sm">{bank.bank} — {bank.name}</p>
                    <span className="text-sm font-medium">{bank.account}</span>
                  </div>

                  {/* QR Code */}
                  <div className="flex justify-center">
                    {!qrError[bank.bank] ? (
                      <div className="bg-white rounded-xl p-3 shadow-inner border border-white/50">
                        <img
                          src={bank.qr}
                          alt={`QR ${bank.bank}`}
                          className="h-48 w-48 object-contain"
                          onError={() => setQrError((e) => ({ ...e, [bank.bank]: true }))}
                        />
                      </div>
                    ) : (
                      <div className="flex h-48 w-48 flex-col items-center justify-center rounded-xl border-2 border-dashed border-current/30 bg-white/60 text-center text-xs text-current/60 gap-2">
                        <QrCode className="h-10 w-10 opacity-40" />
                        <span>ບໍ່ມີ QR Code</span>
                        <span className="text-[10px] opacity-60">ວາງໄຟລ໌ທີ່<br/>/public/images/qr/{bank.bank.toLowerCase()}-qr.png</span>
                      </div>
                    )}
                  </div>

                  <p className="mt-3 text-center text-xs opacity-70">
                    ສະແກນ QR ຫຼື ໂອນໄປບັນຊີ <span className="font-bold">{bank.account}</span>
                  </p>
                  <div className="mt-2 rounded-lg bg-white/60 px-4 py-2 text-center">
                    <span className="text-xs opacity-70">ຈຳນວນທີ່ຕ້ອງໂອນ </span>
                    <span className="font-bold text-base">{formatCurrency(total)}</span>
                  </div>
                </div>
              );
            })()}

            {/* Step 3 — Upload slip */}
            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold text-dark">
                {selectedBank ? "2. ອັບໂຫຼດສະລິບການໂອນ" : "ຮູບສະລິບ"}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              {slipPreview ? (
                <div className="relative">
                  <img
                    src={slipPreview}
                    alt="slip preview"
                    className="w-full max-h-64 rounded-xl object-contain border border-gray-3"
                  />
                  <button
                    onClick={() => { setSlipFile(null); setSlipPreview(null); }}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red/80 text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-3 py-10 text-dark-4 transition hover:border-blue hover:text-blue"
                >
                  <ImageIcon className="h-10 w-10" />
                  <span className="text-sm">ກົດເພື່ອເລືອກຮູບສະລິບ</span>
                  <span className="text-xs">PNG, JPG ຂະໜາດສູງສຸດ 5MB</span>
                </button>
              )}
            </div>

            {slipPreview && (
              <button
                onClick={() => slipMutation.mutate()}
                disabled={slipMutation.isPending}
                className="btn-primary mt-4 w-full"
              >
                {slipMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                ສົ່ງສະລິບ
              </button>
            )}

            <button
              onClick={() => { setSlipDone(true); }}
              className="btn-outline mt-2 w-full text-sm"
            >
              ຂ້ອຍຈະສົ່ງສະລິບຫຼັງ
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // CHECKOUT FORM
  // ============================================
  return (
    <div className="bg-gray-1 py-8">
      <div className="container-custom">
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <Link href="/cart" className="text-dark-4 hover:text-blue">ກະຕ່າ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <span className="text-dark">ຊຳລະເງິນ</span>
        </nav>

        <h1 className="mb-6 text-2xl font-bold text-dark md:text-3xl">ຊຳລະເງິນ</h1>

        <form onSubmit={handleSubmit((v) => submitMutation.mutate(v))}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_400px]">
            <div className="space-y-6">
              {/* Shipping */}
              <div className="rounded-2xl bg-white p-6 shadow-1">
                <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
                  <MapPin className="h-5 w-5 text-blue" />
                  ທີ່ຢູ່ສົ່ງສິນຄ້າ
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="label-field">ຊື່ *</label>
                    <input className="input-field" {...register("first_name")} />
                    {errors.first_name && <p className="mt-1 text-xs text-red">{errors.first_name.message}</p>}
                  </div>
                  <div>
                    <label className="label-field">ນາມສະກຸນ *</label>
                    <input className="input-field" {...register("last_name")} />
                    {errors.last_name && <p className="mt-1 text-xs text-red">{errors.last_name.message}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="label-field">ເບີໂທ *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-4" />
                      <input className="input-field pl-10" {...register("phone_number")} />
                    </div>
                    {errors.phone_number && <p className="mt-1 text-xs text-red">{errors.phone_number.message}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="label-field">ທີ່ຢູ່ຈັດສົ່ງ *</label>
                    <textarea className="input-field min-h-[80px]" placeholder="ບ້ານ, ຖະໜົນ, ເມືອງ" {...register("address")} />
                    {errors.address && <p className="mt-1 text-xs text-red">{errors.address.message}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="label-field">ແຂວງ / ເມືອງ</label>
                    <input className="input-field" placeholder="ນະຄອນຫຼວງວຽງຈັນ" {...register("city")} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label-field">ໝາຍເຫດ (ຖ້າມີ)</label>
                    <textarea className="input-field" placeholder="ເຊັ່ນ: ຫໍ່ຂອງຂວັນ, ສົ່ງຫຼັງ 5 ໂມງ..." {...register("notes")} />
                  </div>
                </div>
              </div>

              {/* Payment */}
              <div className="rounded-2xl bg-white p-6 shadow-1">
                <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
                  <CreditCard className="h-5 w-5 text-blue" />
                  ວິທີຊຳລະເງິນ
                </h2>
                <div className="mt-4 space-y-2">
                  {PAYMENT_METHODS.map((m) => {
                    const Icon = m.icon;
                    const selected = paymentMethod === m.id;
                    return (
                      <label
                        key={m.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 p-4 transition ${selected ? "border-blue bg-blue-light-5" : "border-gray-3 hover:border-blue/50"}`}
                      >
                        <input type="radio" name="payment" checked={selected} onChange={() => setPaymentMethod(m.id)} className="h-4 w-4 accent-blue" />
                        <Icon className={`h-6 w-6 ${selected ? "text-blue" : "text-dark-4"}`} />
                        <div>
                          <p className="font-medium text-dark">{m.label}</p>
                          <p className="text-xs text-dark-4">{m.description}</p>
                        </div>
                        {m.needsSlip && <span className="ml-auto rounded-full bg-blue/10 px-2 py-0.5 text-[11px] font-medium text-blue">ຕ້ອງແນບສະລິບ</span>}
                      </label>
                    );
                  })}
                </div>
                {(paymentMethod === 3 || paymentMethod === 4) && (
                  <div className="mt-4 rounded-lg border border-blue/30 bg-blue-light-5 p-4 text-sm">
                    <p className="font-semibold text-blue-dark">ຂໍ້ມູນບັນຊີໂອນ</p>
                    <ul className="mt-2 space-y-1 text-dark-2">
                      {BANK_INFO.map((b) => (
                        <li key={b.bank}>{b.bank}: {b.account} ({b.name})</li>
                      ))}
                    </ul>
                    <p className="mt-2 text-xs text-dark-4">ຫຼັງຈາກຊຳລະ ຈະໃຫ້ທ່ານອັບໂຫຼດສະລິບໃນຂັ້ນຕອນຖັດໄປ</p>
                  </div>
                )}
              </div>
            </div>

            {/* Order summary */}
            <aside>
              <div className="sticky top-24 rounded-2xl bg-white p-6 shadow-1">
                <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
                  <ShoppingBag className="h-5 w-5 text-blue" />
                  ສະຫຼຸບ
                </h2>
                <div className="mt-4 max-h-[300px] space-y-3 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.item_product_id} className="flex gap-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-gray-1">
                        {item.image ? (
                          <Image src={getImageUrl(item.image, "products")} alt={item.item_name} fill className="object-cover" sizes="56px" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Package className="h-6 w-6 text-gray-4" />
                          </div>
                        )}
                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue text-[10px] font-bold text-white">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-dark line-clamp-1">{item.item_name}</p>
                        <p className="text-xs text-dark-4">{formatCurrency(item.unit_price)} x {item.quantity}</p>
                      </div>
                      <p className="text-sm font-bold text-dark">{formatCurrency(item.unit_price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 space-y-2 border-t border-gray-3 pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-dark-4">ຍອດລວມ</span>
                    <span className="font-medium text-dark">{formatCurrency(subtotalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dark-4">ຄ່າສົ່ງ</span>
                    <span className={`font-medium ${shipping === 0 ? "text-green" : "text-dark"}`}>
                      {shipping === 0 ? "ຟຣີ" : formatCurrency(shipping)}
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex justify-between border-t border-gray-3 pt-4">
                  <span className="font-semibold text-dark">ລວມສຸດທິ</span>
                  <span className="text-2xl font-bold text-blue">{formatCurrency(total)}</span>
                </div>
                <button type="submit" disabled={submitMutation.isPending || items.length === 0} className="btn-primary mt-6 w-full">
                  {submitMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {needsSlip ? "ດຳເນີນການຊຳລະ →" : "ຢືນຢັນສັ່ງຊື້"}
                </button>
                <p className="mt-3 text-center text-xs text-dark-4">
                  ກົດດຳເນີນການ ຖືວ່າທ່ານຍອມຮັບເງື່ອນໄຂ
                </p>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
