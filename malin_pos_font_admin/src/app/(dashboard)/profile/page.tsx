"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  User,
  Upload,
  X,
  Loader2,
  Phone,
  Shield,
  Briefcase,
  Building2,
  Star,
  Camera,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { employeeApi, customerApi } from "@/api";
import { authApi } from "@/api/auth.api";
import { useAuthStore } from "@/store/auth.store";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getImageUrl, formatNumber } from "@/lib/utils";

// ============================================
// Change Password Schema
// ============================================
const passwordSchema = z
  .object({
    old_password: z.string().min(1, "ກະລຸນາປ້ອນລະຫັດຜ່ານເກົ່າ"),
    new_password: z.string().min(6, "ຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ"),
    confirm_password: z.string(),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: "ລະຫັດຜ່ານຢືນຢັນບໍ່ກົງກັນ",
    path: ["confirm_password"],
  });

type PasswordForm = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const userType = user?.employee_id ? "employee" : "customer";

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const folder = userType === "employee" ? "employees" : "customers";
  const userId = userType === "employee" ? user?.employee_id : user?.customer_id;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  // ============================================
  // Upload Image
  // ============================================
  const uploadMutation = useMutation({
    mutationFn: () => {
      if (!imageFile) throw new Error("No file");
      const fd = new FormData();
      fd.append("image", imageFile);
      // ສ້ງ FormData ທີ່ຮັກສາ fields ທີ່ມີຢູ່ແລ້ວ
      if (user?.first_name) fd.append("first_name", user.first_name);
      if (user?.last_name) fd.append("last_name", user.last_name);
      if (user?.phone_number) fd.append("phone_number", user.phone_number);

      return userType === "employee"
        ? employeeApi.update(userId as number, fd)
        : customerApi.update(userId as number, fd);
    },
    onSuccess: (res) => {
      const updated = res.data.data;
      setUser(updated);
      setImageFile(null);
      setImagePreview(null);
      toast.success("ອັບໂຫລດຮູບສຳເລັດ");
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ອັບໂຫລດລົ້ມເຫລວ"),
  });

  // ============================================
  // Change Password
  // ============================================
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImageFile(f);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(f);
  };

  const currentImageUrl = imagePreview || getImageUrl(user?.image, folder);

  return (
    <div className="space-y-6">
      <PageHeader
        title="ໂປຣໄຟລ໌"
        description="ຂໍ້ມູນ ແລະ ການຕັ້ງຄ່າບັນຊີຂອງທ່ານ"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ============================================
            Left: Profile Card
        ============================================ */}
        <Card className="lg:col-span-1">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center">
              {/* Avatar */}
              <div className="relative">
                <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-background bg-muted shadow-lg">
                  {currentImageUrl ? (
                    <Image
                      src={currentImageUrl}
                      alt="Profile"
                      fill
                      className="object-cover"
                      sizes="128px"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/20 to-primary/40">
                      <User className="h-14 w-14 text-primary/60" />
                    </div>
                  )}
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-background bg-primary text-white shadow-sm transition-transform hover:scale-105"
                >
                  <Camera className="h-4 w-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {/* Name + Role */}
              <h2 className="mt-4 text-xl font-bold">
                {user?.first_name} {user?.last_name}
              </h2>
              <div className="mt-1 flex items-center gap-2">
                <Badge variant="info">
                  <Shield className="mr-1 h-3 w-3" />
                  {user?.role?.role_name || "Member"}
                </Badge>
              </div>
              <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                <Phone className="h-4 w-4" />
                {user?.phone_number}
              </p>

              {/* Points (customer only) */}
              {userType === "customer" && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-yellow-50 px-4 py-3 dark:bg-yellow-900/20">
                  <Star className="h-5 w-5 text-yellow-500 fill-current" />
                  <div>
                    <p className="text-xs text-muted-foreground">ຄະແນນສະສົມ</p>
                    <p className="text-lg font-bold text-yellow-600">
                      {formatNumber(user?.points || 0)}
                    </p>
                  </div>
                </div>
              )}

              {/* Employee Info */}
              {userType === "employee" && (
                <div className="mt-4 w-full space-y-2">
                  {user?.position && (
                    <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-2 text-sm">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">ຕຳແໜ່ງ:</span>
                      <span className="font-medium">{user.position.position_name}</span>
                    </div>
                  )}
                  {user?.depart && (
                    <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-2 text-sm">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">ພະແນກ:</span>
                      <span className="font-medium">{user.depart.depart_name}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Upload buttons */}
              {imageFile && (
                <div className="mt-4 flex w-full flex-col gap-2">
                  <Button
                    size="sm"
                    onClick={() => uploadMutation.mutate()}
                    disabled={uploadMutation.isPending}
                  >
                    {uploadMutation.isPending && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    <Upload className="h-4 w-4" />
                    ບັນທຶກຮູບ
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                  >
                    <X className="h-4 w-4" />
                    ຍົກເລີກ
                  </Button>
                </div>
              )}
              {!imageFile && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4" />
                  ປ່ຽນຮູບໂປຣໄຟລ໌
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ============================================
            Right: Info + Password
        ============================================ */}
        <div className="space-y-6 lg:col-span-2">
          {/* Personal Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                ຂໍ້ມູນສ່ວນຕົວ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>ຊື່</Label>
                  <Input value={user?.first_name || ""} readOnly className="bg-muted/40" />
                </div>
                <div className="space-y-2">
                  <Label>ນາມສະກຸນ</Label>
                  <Input value={user?.last_name || ""} readOnly className="bg-muted/40" />
                </div>
                <div className="space-y-2">
                  <Label>ເບີໂທ</Label>
                  <Input value={user?.phone_number || ""} readOnly className="bg-muted/40" />
                </div>
                <div className="space-y-2">
                  <Label>ບົດບາດ</Label>
                  <Input
                    value={user?.role?.role_name || ""}
                    readOnly
                    className="bg-muted/40"
                  />
                </div>
                {userType === "employee" && (
                  <>
                    <div className="space-y-2">
                      <Label>ຕຳແໜ່ງ</Label>
                      <Input
                        value={user?.position?.position_name || "-"}
                        readOnly
                        className="bg-muted/40"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>ພະແນກ</Label>
                      <Input
                        value={user?.depart?.depart_name || "-"}
                        readOnly
                        className="bg-muted/40"
                      />
                    </div>
                  </>
                )}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                * ຕ້ອງການແກ້ໄຂຂໍ້ມູນ ກະລຸນາຕິດຕໍ່ Admin
              </p>
            </CardContent>
          </Card>

          {/* Account Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                ຂໍ້ມູນບັນຊີ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">ປະເພດບັນຊີ</p>
                      <p className="text-xs text-muted-foreground">
                        {userType === "employee" ? "ພະນັກງານ" : "ລູກຄ້າ"}
                      </p>
                    </div>
                  </div>
                  <Badge variant={userType === "employee" ? "info" : "success"}>
                    {userType === "employee" ? "Employee" : "Customer"}
                  </Badge>
                </div>

                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-600">
                      <Shield className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">ສະຖານະ</p>
                      <p className="text-xs text-muted-foreground">ບັນຊີນີ້ໃຊ້ງານໄດ້ປົກກະຕິ</p>
                    </div>
                  </div>
                  <Badge variant="success">ໃຊ້ງານ</Badge>
                </div>

                {userType === "customer" && (
                  <div className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-100 text-yellow-600">
                        <Star className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">ຄະແນນສະສົມ</p>
                        <p className="text-xs text-muted-foreground">1 ຄະແນນ = 10,000 ກີບ</p>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-yellow-600">
                      {formatNumber(user?.points || 0)}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                ປ່ຽນລະຫັດຜ່ານ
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
                    <p className="text-xs text-destructive">
                      {errors.old_password.message}
                    </p>
                  )}
                </div>

                <Separator />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>ລະຫັດຜ່ານໃໝ່ *</Label>
                    <Input
                      type="password"
                      placeholder="ຢ່າງໜ້ອຍ 6 ຕົວ"
                      {...register("new_password")}
                    />
                    {errors.new_password && (
                      <p className="text-xs text-destructive">
                        {errors.new_password.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>ຢືນຢັນລະຫັດຜ່ານໃໝ່ *</Label>
                    <Input
                      type="password"
                      placeholder="ຢ່າງໜ້ອຍ 6 ຕົວ"
                      {...register("confirm_password")}
                    />
                    {errors.confirm_password && (
                      <p className="text-xs text-destructive">
                        {errors.confirm_password.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                  <p className="font-medium">ຂໍ້ກຳນົດລະຫັດຜ່ານ:</p>
                  <ul className="mt-1 list-inside list-disc space-y-0.5">
                    <li>ຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ</li>
                    <li>ຄວນໃຊ້ຕົວເລກ ແລະ ຕົວອັກສອນຜະສົມ</li>
                    <li>ບໍ່ຄວນໃຊ້ຂໍ້ມູນສ່ວນຕົວ</li>
                  </ul>
                </div>

                <Button
                  type="submit"
                  disabled={passwordMutation.isPending}
                  className="w-full md:w-auto"
                >
                  {passwordMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  ປ່ຽນລະຫັດຜ່ານ
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}