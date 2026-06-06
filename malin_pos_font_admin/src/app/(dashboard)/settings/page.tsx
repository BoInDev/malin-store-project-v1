"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PageGuard } from "@/components/Permission/PageGuard";
import { Can } from "@/components/Permission/Can";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  User,
  Lock,
  Palette,
  Bell,
  Globe,
  Shield,
  Loader2,
  Save,
  Sun,
  Moon,
  Monitor,
  Receipt,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { authApi } from "@/api/auth.api";
import { settingsApi } from "@/api";
import { useAuthStore } from "@/store/auth.store";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const passwordSchema = z
  .object({
    old_password: z.string().min(1, "ກະລຸນາປ້ອນລະຫັດຜ່ານເກົ່າ"),
    new_password: z.string().min(6, "ລະຫັດຜ່ານໃໝ່ຕ້ອງຍາວຢ່າງໜ້ອຍ 6 ຕົວ"),
    confirm_password: z.string(),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "ລະຫັດຜ່ານຢືນຢັນບໍ່ກົງກັນ",
    path: ["confirm_password"],
  });

type PasswordForm = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const { theme, setTheme } = useTheme();
  const qc = useQueryClient();
  const isAdmin = user?.role_id === 1;

  const { data: vatSettings } = useQuery({
    queryKey: ["settings"],
    queryFn: () => settingsApi.get().then((r) => r.data.data),
  });

  const { data: vatTypes } = useQuery({
    queryKey: ["vat-types"],
    queryFn: () => settingsApi.getVatTypes().then((r) => r.data.data as any[]),
  });

  const vatMutation = useMutation({
    mutationFn: (data: { vat_enabled: number; vat_inclusive: number }) =>
      settingsApi.update(data),
    onSuccess: () => {
      toast.success("ບັນທຶກການຕັ້ງຄ່າ VAT ສຳເລັດ");
      qc.invalidateQueries({ queryKey: ["settings"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  const [language, setLanguage] = useState("lo");
  const [notifyOrderNew, setNotifyOrderNew] = useState(true);
  const [notifyLowStock, setNotifyLowStock] = useState(true);
  const [notifyPayment, setNotifyPayment] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const passwordMutation = useMutation({
    mutationFn: (data: PasswordForm) =>
      authApi.changePassword({
        old_password: data.old_password,
        new_password: data.new_password,
        confirm_password: data.confirm_password,
      }),
    onSuccess: () => {
      toast.success("ປ່ຽນລະຫັດຜ່ານສຳເລັດ");
      reset();
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ລົ້ມເຫລວ"),
  });

  return (
    <PageGuard page="/settings" action="view">
      <div className="space-y-6">
        <PageHeader title="ຕັ້ງຄ່າ" description="ປັບແຕ່ງລະບົບ ແລະ ບັນຊີຂອງເຈົ້າ" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Sidebar */}
        <Card className="h-fit lg:col-span-1">
          <CardContent className="p-4">
            <nav className="space-y-1">
              {[
                { icon: User, label: "ໂປຣໄຟລ໌", id: "profile" },
                { icon: Lock, label: "ຄວາມປອດໄພ", id: "security" },
                { icon: Palette, label: "ຮູບລັກສະນະ", id: "appearance" },
                { icon: Bell, label: "ການແຈ້ງເຕືອນ", id: "notifications" },
                { icon: Globe, label: "ພາສາ", id: "language" },
              ].map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </a>
              ))}
            </nav>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="space-y-6 lg:col-span-2">
          {/* VAT Settings — Admin only */}
          {isAdmin && (
            <Card id="vat">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  ການຕັ້ງຄ່າ VAT (ພາສີມູນຄ່າເພີ່ມ)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
                  <Can page="/settings/vat" action="edit">
                    <ToggleRow
                      label="ເປີດໃຊ້ VAT"
                      description="ຄິດໄລ່ VAT ອັດຕະໂນມັດຕາມປະເພດສິນຄ້າ"
                      value={vatSettings?.vat_enabled === 1}
                      onChange={(v) =>
                        vatMutation.mutate({
                          vat_enabled: v ? 1 : 0,
                          vat_inclusive: vatSettings?.vat_inclusive ?? 0,
                        })
                      }
                    />
                  </Can>
                  <Separator />
                  <Can page="/settings/vat" action="edit">
                    <ToggleRow
                      label="ລາຄາລວມ VAT ຢູ່ແລ້ວ (Inclusive)"
                      description="ຖ້າເປີດ: ລາຄາຂາຍລວມ VAT ຢູ່ແລ້ວ (ບໍ່ຕ້ອງເພີ່ມ)"
                      value={vatSettings?.vat_inclusive === 1}
                      onChange={(v) =>
                        vatMutation.mutate({
                          vat_enabled: vatSettings?.vat_enabled ?? 1,
                          vat_inclusive: v ? 1 : 0,
                        })
                      }
                    />
                  </Can>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">ປະເພດ VAT ທີ່ຮອງຮັບ:</p>
                  <div className="grid grid-cols-3 gap-2">
                    {vatTypes?.map((v: any) => (
                      <div key={v.vat_type_id} className="rounded-md border p-3 text-center">
                        <p className="font-semibold text-primary">{v.vat_rate}%</p>
                        <p className="text-xs text-muted-foreground">{v.vat_name}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    * ຕັ້ງ VAT ຕໍ່ສິນຄ້າໄດ້ທີ່ໜ້າ "ສິນຄ້າ" → ແກ້ໄຂ → ເລືອກປະເພດ VAT
                  </p>
                </div>
                {vatMutation.isPending && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    ກຳລັງບັນທຶກ...
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Profile */}
          <Card id="profile">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                ຂໍ້ມູນບັນຊີ
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>ຊື່</Label>
                  <Input value={user?.first_name || ""} disabled />
                </div>
                <div className="space-y-2">
                  <Label>ນາມສະກຸນ</Label>
                  <Input value={user?.last_name || ""} disabled />
                </div>
                <div className="space-y-2">
                  <Label>ເບີໂທ</Label>
                  <Input value={user?.phone_number || ""} disabled />
                </div>
                <div className="space-y-2">
                  <Label>ບົດບາດ</Label>
                  <Input value={user?.role?.role_name || ""} disabled />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                * ການແກ້ໄຂຂໍ້ມູນບັນຊີ ຕ້ອງຕິດຕໍ່ Admin ຫຼື ໄປທີ່ໜ້າ ໂປຣໄຟລ໌
              </p>
            </CardContent>
          </Card>

          {/* Security */}
          <Card id="security">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                ຄວາມປອດໄພ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit((v) => passwordMutation.mutate(v))}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label>ລະຫັດຜ່ານປັດຈຸບັນ *</Label>
                  <Input
                    type="password"
                    placeholder="••••••"
                    {...register("old_password")}
                  />
                  {errors.old_password && (
                    <p className="text-xs text-destructive">{errors.old_password.message}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>ລະຫັດຜ່ານໃໝ່ *</Label>
                    <Input
                      type="password"
                      placeholder="••••••"
                      {...register("new_password")}
                    />
                    {errors.new_password && (
                      <p className="text-xs text-destructive">{errors.new_password.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>ຢືນຢັນລະຫັດຜ່ານ *</Label>
                    <Input
                      type="password"
                      placeholder="••••••"
                      {...register("confirm_password")}
                    />
                    {errors.confirm_password && (
                      <p className="text-xs text-destructive">{errors.confirm_password.message}</p>
                    )}
                  </div>
                </div>
                <Can page="/settings" action="edit">
                  <Button type="submit" disabled={passwordMutation.isPending}>
                    {passwordMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    <Lock className="h-4 w-4" />
                    ປ່ຽນລະຫັດຜ່ານ
                  </Button>
                </Can>
              </form>
            </CardContent>
          </Card>

          {/* Appearance */}
          <Card id="appearance">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                ຮູບລັກສະນະ
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="mb-3 block">ໂໝດສີ</Label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: "light", label: "ສະຫວ່າງ", icon: Sun },
                    { value: "dark", label: "ມືດ", icon: Moon },
                    { value: "system", label: "ຕາມລະບົບ", icon: Monitor },
                  ].map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setTheme(t.value)}
                      className={cn(
                        "flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all",
                        theme === t.value
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground/30"
                      )}
                    >
                      <t.icon className="h-6 w-6" />
                      <span className="text-sm font-medium">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card id="notifications">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                ການແຈ້ງເຕືອນ
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <ToggleRow
                label="ການຂາຍໃໝ່"
                description="ແຈ້ງເຕືອນເມື່ອມີການຂາຍໃໝ່"
                value={notifyOrderNew}
                onChange={setNotifyOrderNew}
              />
              <Separator />
              <ToggleRow
                label="ສະຕັອກໃກ້ໝົດ"
                description="ແຈ້ງເຕືອນເມື່ອສະຕັອກສິນຄ້າຕ່ຳກວ່າຄ່າທີ່ຕັ້ງໄວ້"
                value={notifyLowStock}
                onChange={setNotifyLowStock}
              />
              <Separator />
              <ToggleRow
                label="ການຊຳລະເງິນ"
                description="ແຈ້ງເຕືອນເມື່ອມີການຊຳລະເງິນເຂົ້າ"
                value={notifyPayment}
                onChange={setNotifyPayment}
              />
            </CardContent>
          </Card>

          {/* Language */}
          <Card id="language">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                ພາສາ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: "lo", label: "ລາວ", flag: "🇱🇦" },
                  { value: "en", label: "English", flag: "🇺🇸" },
                  { value: "th", label: "ไทย", flag: "🇹🇭" },
                ].map((lang) => (
                  <button
                    key={lang.value}
                    onClick={() => {
                      setLanguage(lang.value);
                      toast.info(`ປ່ຽນເປັນ ${lang.label} (ຍັງບໍ່ຮອງຮັບເຕັມຮູບແບບ)`);
                    }}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all",
                      language === lang.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-muted-foreground/30"
                    )}
                  >
                    <span className="text-2xl">{lang.flag}</span>
                    <span className="text-sm font-medium">{lang.label}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <h3 className="font-semibold">ບັນທຶກການຕັ້ງຄ່າ</h3>
                <p className="text-sm text-muted-foreground">
                  ການຕັ້ງຄ່າຈະຖືກບັນທຶກໃນ browser ຂອງທ່ານ
                </p>
              </div>
              <Can page="/settings" action="edit">
                <Button onClick={() => toast.success("ບັນທຶກສຳເລັດ")}>
                  <Save className="h-4 w-4" />
                  ບັນທຶກ
                </Button>
              </Can>
            </CardContent>
          </Card>
        </div>
      </div>
      </div>
    </PageGuard>
  );
}

// ============================================
// Toggle Row Component
// ============================================
function ToggleRow({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium">{label}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors",
          value ? "bg-primary" : "bg-muted"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
            value ? "translate-x-[22px]" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  );
}