"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import {
  ChevronRight,
  Lock,
  Loader2,
  Save,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";
import { customerApi } from "@/api";

const schema = z
  .object({
    current_password: z.string().min(1, "ກະລຸນາປ້ອນລະຫັດເກົ່າ"),
    new_password: z.string().min(6, "ຢ່າງໜ້ອຍ 6 ຕົວ"),
    confirm_password: z.string(),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: "ລະຫັດໃໝ່ບໍ່ກົງກັນ",
    path: ["confirm_password"],
  });

type FormValues = z.infer<typeof schema>;

export default function SettingsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) router.push("/signin");
  }, [isAuthenticated, router]);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const changeMutation = useMutation({
    mutationFn: (data: FormValues) =>
      customerApi.changePassword({
        current_password: data.current_password,
        new_password: data.new_password,
      }),
    onSuccess: () => {
      toast.success("ປ່ຽນລະຫັດສຳເລັດ");
      reset();
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ປ່ຽນລະຫັດລົ້ມເຫລວ"),
  });

  return (
    <div className="bg-gray-1 py-8">
      <div className="container-custom">
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <Link href="/account" className="text-dark-4 hover:text-blue">ບັນຊີ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <span className="text-dark">ຕັ້ງຄ່າ</span>
        </nav>

        <Link
          href="/account"
          className="mb-6 inline-flex items-center gap-2 text-sm text-dark-3 hover:text-blue"
        >
          <ArrowLeft className="h-4 w-4" />
          ກັບໄປຍັງບັນຊີ
        </Link>

        <h1 className="mb-6 text-2xl font-bold text-dark md:text-3xl">ຕັ້ງຄ່າ</h1>

        <div className="mx-auto max-w-2xl space-y-6">
          {/* Change password */}
          <form
            onSubmit={handleSubmit((v) => changeMutation.mutate(v))}
            className="rounded-2xl bg-white p-6 shadow-1"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
              <Lock className="h-5 w-5 text-blue" />
              ປ່ຽນລະຫັດຜ່ານ
            </h2>

            <div className="mt-6 space-y-4">
              <div>
                <label className="label-field">ລະຫັດຜ່ານປະຈຸບັນ</label>
                <div className="relative">
                  <input
                    type={show ? "text" : "password"}
                    className="input-field pr-10"
                    {...register("current_password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-4"
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.current_password && (
                  <p className="mt-1 text-xs text-red">{errors.current_password.message}</p>
                )}
              </div>

              <div>
                <label className="label-field">ລະຫັດຜ່ານໃໝ່</label>
                <input
                  type={show ? "text" : "password"}
                  className="input-field"
                  {...register("new_password")}
                />
                {errors.new_password && (
                  <p className="mt-1 text-xs text-red">{errors.new_password.message}</p>
                )}
              </div>

              <div>
                <label className="label-field">ຢືນຢັນລະຫັດໃໝ່</label>
                <input
                  type={show ? "text" : "password"}
                  className="input-field"
                  {...register("confirm_password")}
                />
                {errors.confirm_password && (
                  <p className="mt-1 text-xs text-red">{errors.confirm_password.message}</p>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={changeMutation.isPending}
                className="btn-primary"
              >
                {changeMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                ປ່ຽນລະຫັດ
              </button>
            </div>
          </form>

          {/* Other settings */}
          <div className="rounded-2xl bg-white p-6 shadow-1">
            <h2 className="text-lg font-bold text-dark">ການແຈ້ງເຕືອນ</h2>
            <div className="mt-6 space-y-4">
              <ToggleItem
                label="ແຈ້ງເຕືອນທາງ Email"
                description="ຮັບແຈ້ງເຕືອນຄຳສັ່ງຊື້, ໂປຣໂມຊັນ"
              />
              <ToggleItem
                label="ແຈ້ງເຕືອນທາງ SMS"
                description="ຮັບແຈ້ງເຕືອນຜ່ານເບີໂທ"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ToggleItem({ label, description }: { label: string; description: string }) {
  const [enabled, setEnabled] = useState(true);
  return (
    <div className="flex items-start justify-between">
      <div>
        <p className="font-medium text-dark">{label}</p>
        <p className="text-sm text-dark-4">{description}</p>
      </div>
      <button
        onClick={() => setEnabled((v) => !v)}
        className={`relative h-6 w-11 rounded-full transition ${
          enabled ? "bg-blue" : "bg-gray-3"
        }`}
      >
        <div
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            enabled ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}
