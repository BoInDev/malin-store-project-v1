"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, Loader2, Phone, Lock, Store, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi, type LoginPayload } from "@/api/auth.api";
import { permissionApi } from "@/api/permission.api";
import { useAuthStore } from "@/store/auth.store";
import { usePermissionStore } from "@/store/permission.store";

const schema = z.object({
  phone_number: z.string().min(1, "ກະລຸນາປ້ອນເບີໂທ"),
  password: z.string().min(4, "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 4 ຕົວອັກສອນ"),
  user_type: z.enum(["employee", "customer"]).default("employee"),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const setPermissions = usePermissionStore((s) => s.setPermissions);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { user_type: "employee" },
  });

  const loginMutation = useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: async (res) => {
      const { accessToken, user } = res.data.data;
      setAuth(user, accessToken);
      try {
        const permRes = await permissionApi.getMyPermissions();
        setPermissions(permRes.data.data ?? {});
      } catch {
        // Non-fatal: permissions will be empty (admin always bypasses checks)
      }
      toast.success("ເຂົ້າສູ່ລະບົບສຳເລັດ");
      router.push("/dashboard");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "ເຂົ້າສູ່ລະບົບລົ້ມເຫລວ");
    },
  });

  const onSubmit = (values: FormValues) => {
    loginMutation.mutate({
      phone_number: values.phone_number,
      password: values.password,
      user_type: "employee",
    });
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left side - Branding */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-10 text-white lg:flex lg:w-1/2">
        {/* Decorative blobs */}
        <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-purple-500/20 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white">
            <Store className="h-6 w-6 text-slate-900" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Malin POS</h1>
            <p className="text-xs text-white/60">ລະບົບຈັດການຮ້ານຄ້າ</p>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs backdrop-blur">
              <Sparkles className="h-3 w-3" />
              ລະບົບຄົບວົງຈອນ
            </div>
            <h2 className="text-4xl font-bold leading-tight">
              ຍິນດີຕ້ອນຮັບ
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Malin Store
              </span>
            </h2>
            <p className="mt-4 max-w-md text-white/70">
              ຈັດການການຂາຍ, ສະຕັອກສິນຄ້າ, ການສັ່ງຊື້ ແລະ ລາຍງານ ຄົບໃນບ່ອນດຽວ
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-2 gap-3"
          >
            {[
              { label: "POS", desc: "ຂາຍສິນຄ້າ" },
              { label: "Stock", desc: "ສະຕັອກ" },
              { label: "Reports", desc: "ລາຍງານ" },
              { label: "Members", desc: "ສະມາຊິກ" },
            ].map((f) => (
              <div
                key={f.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur"
              >
                <p className="text-sm font-semibold">{f.label}</p>
                <p className="text-xs text-white/60">{f.desc}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <p className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} Malin Store. ສະຫງວນລິຂະສິດ.
        </p>
      </div>

      {/* Right side - Form */}
      <div className="flex w-full flex-col items-center justify-center p-6 lg:w-1/2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary">
              <Store className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Malin POS</h1>
              <p className="text-xs text-muted-foreground">Admin Panel</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight">ເຂົ້າສູ່ລະບົບ</h2>
            <p className="mt-2 text-muted-foreground">ຍິນດີຕ້ອນຮັບກັບ! ກະລຸນາເຂົ້າສູ່ລະບົບ</p>
          </div>


          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">ເບີໂທລະສັບ</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="phone"
                  placeholder="020-12345678"
                  className="pl-10"
                  {...register("phone_number")}
                />
              </div>
              {errors.phone_number && (
                <p className="text-xs text-destructive">{errors.phone_number.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">ລະຫັດຜ່ານ</Label>
                <button
                  type="button"
                  className="text-xs text-primary hover:underline"
                  onClick={() => toast.info("ຕິດຕໍ່ Admin ເພື່ອ reset ລະຫັດຜ່ານ")}
                >
                  ລືມລະຫັດຜ່ານ?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••"
                  className="pl-10 pr-10"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              ເຂົ້າສູ່ລະບົບ
            </Button>
          </form>

        </motion.div>
      </div>
    </div>
  );
}
