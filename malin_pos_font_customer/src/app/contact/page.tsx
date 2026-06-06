"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  Loader2,
  Facebook,
  Instagram,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(1, "ກະລຸນາປ້ອນຊື່"),
  email: z.string().email("ອີເມລບໍ່ຖືກຕ້ອງ"),
  phone: z.string().min(1, "ກະລຸນາປ້ອນເບີໂທ"),
  subject: z.string().min(1, "ກະລຸນາປ້ອນຫົວຂໍ້"),
  message: z.string().min(10, "ຂໍ້ຄວາມຢ່າງໜ້ອຍ 10 ຕົວ"),
});

type FormValues = z.infer<typeof schema>;

export default function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1000));
    toast.success("ສົ່ງຂໍ້ຄວາມສຳເລັດ! ເຮົາຈະຕິດຕໍ່ກັບໂດຍໄວ");
    reset();
    setSubmitting(false);
  };

  return (
    <div className="bg-gray-1 py-8">
      <div className="container-custom">
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <span className="text-dark">ຕິດຕໍ່</span>
        </nav>

        <div className="text-center">
          <h1 className="text-3xl font-bold text-dark md:text-4xl">ຕິດຕໍ່ເຮົາ</h1>
          <p className="mx-auto mt-2 max-w-2xl text-dark-4">
            ຍິນດີຮັບຟັງທຸກຄຳແນະນຳ ແລະ ຄຳຖາມຈາກທ່ານ
          </p>
        </div>

        {/* Contact info cards */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-4">
          <ContactCard
            icon={MapPin}
            title="ທີ່ຢູ່"
            content="ນະຄອນຫຼວງວຽງຈັນ"
            sub="ສປປ ລາວ"
            color="blue"
          />
          <ContactCard
            icon={Phone}
            title="ໂທຫາເຮົາ"
            content="020-12345678"
            sub="ຈັນ-ສຸກ 8:00-17:00"
            color="green"
            href="tel:020-12345678"
          />
          <ContactCard
            icon={Mail}
            title="ອີເມລ"
            content="info@malinstore.la"
            sub="ຕອບກັບໃນ 24 ຊມ"
            color="yellow"
            href="mailto:info@malinstore.la"
          />
          <ContactCard
            icon={Clock}
            title="ເວລາເປີດ"
            content="ຈັນ-ສຸກ 8:00-17:00"
            sub="ເສົາ 8:00-12:00"
            color="red"
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr]">
          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl bg-white p-6 shadow-1">
            <h2 className="text-xl font-bold text-dark">ສົ່ງຂໍ້ຄວາມຫາເຮົາ</h2>
            <p className="mt-1 text-sm text-dark-4">ກະລຸນາຕື່ມຂໍ້ມູນຂ້າງລຸ່ມ</p>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label-field">ຊື່ *</label>
                <input className="input-field" {...register("name")} />
                {errors.name && <p className="mt-1 text-xs text-red">{errors.name.message}</p>}
              </div>
              <div>
                <label className="label-field">ເບີໂທ *</label>
                <input className="input-field" {...register("phone")} />
                {errors.phone && <p className="mt-1 text-xs text-red">{errors.phone.message}</p>}
              </div>
              <div className="md:col-span-2">
                <label className="label-field">ອີເມລ *</label>
                <input type="email" className="input-field" {...register("email")} />
                {errors.email && <p className="mt-1 text-xs text-red">{errors.email.message}</p>}
              </div>
              <div className="md:col-span-2">
                <label className="label-field">ຫົວຂໍ້ *</label>
                <input className="input-field" {...register("subject")} />
                {errors.subject && <p className="mt-1 text-xs text-red">{errors.subject.message}</p>}
              </div>
              <div className="md:col-span-2">
                <label className="label-field">ຂໍ້ຄວາມ *</label>
                <textarea className="input-field min-h-[140px]" {...register("message")} />
                {errors.message && <p className="mt-1 text-xs text-red">{errors.message.message}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-6 w-full md:w-auto"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              ສົ່ງຂໍ້ຄວາມ
            </button>
          </form>

          {/* Map / Social */}
          <div className="space-y-6">
            <div className="overflow-hidden rounded-2xl bg-white shadow-1">
              <div className="aspect-square w-full bg-gradient-to-br from-blue-light-5 to-blue-light-3 md:aspect-video">
                <div className="flex h-full w-full items-center justify-center">
                  <div className="text-center">
                    <MapPin className="mx-auto h-16 w-16 text-blue" />
                    <p className="mt-3 font-semibold text-dark">Malin Store</p>
                    <p className="text-sm text-dark-4">ນະຄອນຫຼວງວຽງຈັນ, ສປປ ລາວ</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-1">
              <h3 className="font-bold text-dark">ຕິດຕາມເຮົາ</h3>
              <p className="mt-1 text-sm text-dark-4">ຮັບຂ່າວສານ ແລະ ໂປຣໂມຊັນພິເສດ</p>
              <div className="mt-4 flex gap-3">
                <a href="#" className="flex h-12 w-12 items-center justify-center rounded-md bg-blue text-white hover:bg-blue-dark">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="flex h-12 w-12 items-center justify-center rounded-md bg-red text-white hover:bg-red-dark">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="flex h-12 w-12 items-center justify-center rounded-md bg-red text-white hover:bg-red-dark">
                  <Youtube className="h-5 w-5" />
                </a>
              </div>
            </div>

            <div className="rounded-2xl bg-blue p-6 text-white">
              <h3 className="font-bold">ຕ້ອງການຄວາມຊ່ວຍເຫຼືອດ່ວນ?</h3>
              <p className="mt-1 text-sm text-blue-light-3">ໂທຫາເຮົາທັນທີ</p>
              <a
                href="tel:020-12345678"
                className="mt-4 inline-flex items-center gap-2 rounded-md bg-white px-6 py-3 font-medium text-blue hover:bg-blue-light-5"
              >
                <Phone className="h-4 w-4" />
                020-12345678
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactCard({ icon: Icon, title, content, sub, color, href }: any) {
  const colorClasses: Record<string, string> = {
    blue: "bg-blue-light-5 text-blue",
    green: "bg-green-light-6 text-green",
    yellow: "bg-yellow-light-2 text-yellow-dark-2",
    red: "bg-red-light-6 text-red",
  };
  const Comp: any = href ? "a" : "div";
  return (
    <Comp
      {...(href ? { href } : {})}
      className="rounded-2xl bg-white p-5 text-center shadow-1 transition hover:shadow-3"
    >
      <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${colorClasses[color]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 text-sm text-dark-4">{title}</p>
      <p className="font-semibold text-dark">{content}</p>
      <p className="text-xs text-dark-4">{sub}</p>
    </Comp>
  );
}
