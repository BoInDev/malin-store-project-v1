"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, Loader2, Phone, Lock, User, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "@/api";

const schema = z
  .object({
    first_name: z.string().min(1, "ກະລຸນາປ້ອນຊື່"),
    last_name: z.string().min(1, "ກະລຸນາປ້ອນນາມສະກຸນ"),
    phone_number: z.string().min(1, "ກະລຸນາປ້ອນເບີໂທ"),
    password: z.string().min(6, "ຢ່າງໜ້ອຍ 6 ຕົວ"),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "ລະຫັດຜ່ານບໍ່ກົງກັນ",
    path: ["confirm_password"],
  });

type FormValues = z.infer<typeof schema>;

export default function SignUpPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const registerMutation = useMutation({
    mutationFn: (data: FormValues) => authApi.register(data),
    onSuccess: () => {
      toast.success("ສະໝັກສຳເລັດ! ກະລຸນາເຂົ້າສູ່ລະບົບ");
      router.push("/signin");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ສະໝັກລົ້ມເຫລວ"),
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
            <h1 className="mt-4 text-2xl font-bold text-dark">ສະໝັກສະມາຊິກ</h1>
            <p className="mt-1 text-sm text-dark-4">ສ້າງບັນຊີໃໝ່</p>
          </div>

          <form onSubmit={handleSubmit((v) => registerMutation.mutate(v))} className="mt-8 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-field">ຊື່</label>
                <input className="input-field" placeholder="ບຸນມາ" {...register("first_name")} />
                {errors.first_name && (
                  <p className="mt-1 text-xs text-red">{errors.first_name.message}</p>
                )}
              </div>
              <div>
                <label className="label-field">ນາມສະກຸນ</label>
                <input className="input-field" placeholder="ຈັນທະວົງ" {...register("last_name")} />
                {errors.last_name && (
                  <p className="mt-1 text-xs text-red">{errors.last_name.message}</p>
                )}
              </div>
            </div>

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
              <label className="label-field">ລະຫັດຜ່ານ</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-4" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="input-field pl-10 pr-10"
                  placeholder="ຢ່າງໜ້ອຍ 6 ຕົວ"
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

            <div>
              <label className="label-field">ຢືນຢັນລະຫັດຜ່ານ</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-4" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="input-field pl-10"
                  placeholder="ຢ່າງໜ້ອຍ 6 ຕົວ"
                  {...register("confirm_password")}
                />
              </div>
              {errors.confirm_password && (
                <p className="mt-1 text-xs text-red">{errors.confirm_password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="btn-primary w-full"
            >
              {registerMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              ສະໝັກສະມາຊິກ
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-dark-4">
            ມີບັນຊີແລ້ວ?{" "}
            <Link href="/signin" className="font-medium text-blue hover:underline">
              ເຂົ້າສູ່ລະບົບ
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
