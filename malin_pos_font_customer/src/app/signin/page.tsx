"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, Loader2, Phone, Lock, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "@/api";
import { useAuthStore } from "@/store/auth.store";

const schema = z.object({
  phone_number: z.string().min(1, "ກະລຸນາປ້ອນເບີໂທ"),
  password: z.string().min(4, "ຢ່າງໜ້ອຍ 4 ຕົວ"),
});

type FormValues = z.infer<typeof schema>;

export default function SignInPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const loginMutation = useMutation({
    mutationFn: (data: FormValues) =>
      authApi.login(data as { phone_number: string; password: string }),
    onSuccess: (res) => {
      const { accessToken, user } = res.data.data;
      setAuth(user, accessToken);
      toast.success("ເຂົ້າສູ່ລະບົບສຳເລັດ");
      router.push("/");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເຂົ້າສູ່ລະບົບລົ້ມເຫລວ"),
  });

  return (
    <div className="bg-gray-1 py-12 md:py-16">
      <div className="container-custom">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-dark-3 hover:text-blue"
        >
          <ArrowLeft className="h-4 w-4" />
          ກັບໄປໜ້າຫຼັກ
        </Link>

        <div className="mx-auto max-w-md rounded-2xl bg-white p-8 shadow-1">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue">
              <span className="text-2xl font-bold text-white">M</span>
            </div>
            <h1 className="mt-4 text-2xl font-bold text-dark">ເຂົ້າສູ່ລະບົບ</h1>
            <p className="mt-1 text-sm text-dark-4">ຍິນດີຕ້ອນຮັບກັບ Malin Store</p>
          </div>

          <form onSubmit={handleSubmit((v) => loginMutation.mutate(v))} className="mt-8 space-y-5">
            <div>
              <label className="label-field">ເບີໂທ</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-4" />
                <input
                  className="input-field pl-10"
                  placeholder="020-12345678"
                  {...register("phone_number")}
                />
              </div>
              {errors.phone_number && (
                <p className="mt-1 text-xs text-red">{errors.phone_number.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="label-field">ລະຫັດຜ່ານ</label>
                <button type="button" className="text-xs text-blue hover:underline">
                  ລືມລະຫັດຜ່ານ?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-4" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="input-field pl-10 pr-10"
                  placeholder="••••••"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-4"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="btn-primary w-full"
            >
              {loginMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              ເຂົ້າສູ່ລະບົບ
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-dark-4">
            ຍັງບໍ່ມີບັນຊີ?{" "}
            <Link href="/signup" className="font-medium text-blue hover:underline">
              ສະໝັກສະມາຊິກ
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
