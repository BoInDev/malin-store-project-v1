"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronRight,
  User,
  Star,
  Package,
  Settings,
  Camera,
  Loader2,
  Save,
  Phone,
  Heart,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";
import { useWishlistStore } from "@/store/wishlist.store";
import { customerApi } from "@/api";
import { formatNumber, getImageUrl } from "@/lib/utils";

export default function AccountPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { user, isAuthenticated, setUser } = useAuthStore();
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (!isAuthenticated) router.push("/signin");
  }, [isAuthenticated, router]);

  const { register, handleSubmit, reset } = useForm<any>();

  useEffect(() => {
    if (user) {
      reset({
        first_name: user.first_name,
        last_name: user.last_name,
        phone_number: user.phone_number,
      });
    }
  }, [user, reset]);

  const { data: stats } = useQuery({
    queryKey: ["customer-stats"],
    queryFn: () => customerApi.getStats().then((r) => r.data?.data),
    enabled: isAuthenticated,
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => {
      const formData = new FormData();
      Object.keys(data).forEach((k) => {
        if (data[k] != null) formData.append(k, data[k]);
      });
      if (imageFile) formData.append("image", imageFile);
      return customerApi.updateMe(formData);
    },
    onSuccess: (res) => {
      toast.success("ບັນທຶກສຳເລັດ");
      const updatedUser = { ...user, ...res.data.data };
      setUser(updatedUser as any);
      setImageFile(null);
      setImagePreview(null);
      qc.invalidateQueries({ queryKey: ["me"] });
      qc.invalidateQueries({ queryKey: ["customer-stats"] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ບັນທຶກລົ້ມເຫລວ"),
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  if (!user) return null;

  return (
    <div className="bg-gray-1 py-8">
      <div className="container-custom">
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</Link>
          <ChevronRight className="h-3 w-3 text-dark-4" />
          <span className="text-dark">ບັນຊີຂອງຂ້ອຍ</span>
        </nav>

        <h1 className="mb-6 text-2xl font-bold text-dark md:text-3xl">ບັນຊີຂອງຂ້ອຍ</h1>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          {/* Sidebar */}
          <aside className="rounded-2xl bg-white p-6 shadow-1">
            <div className="text-center">
              <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-full bg-blue">
                {(imagePreview || user.image) ? (
                  <Image
                    src={imagePreview || getImageUrl(user.image, "customers")}
                    alt={user.first_name}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-white">
                    {user.first_name?.[0] || "U"}
                  </div>
                )}
              </div>
              <p className="mt-3 font-semibold text-dark">{user.first_name} {user.last_name}</p>
              <p className="text-sm text-dark-4">{user.phone_number}</p>
              <div className="mt-3 flex items-center justify-center gap-1 rounded-full bg-yellow-light-2 px-3 py-1 text-sm text-yellow-dark-2">
                <Star className="h-3.5 w-3.5 fill-current" />
                <span className="font-medium">{formatNumber(user.points || 0)} ຄະແນນ</span>
              </div>
            </div>

            <div className="mt-6 space-y-1">
              <Link
                href="/account"
                className="flex items-center gap-2 rounded-md bg-blue-light-5 px-3 py-2 text-sm font-medium text-blue"
              >
                <User className="h-4 w-4" />
                ໂປຣໄຟລ໌
              </Link>
              <Link
                href="/orders"
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-dark hover:bg-gray-1"
              >
                <Package className="h-4 w-4" />
                ຄຳສັ່ງຊື້ຂອງຂ້ອຍ
              </Link>
              <Link
                href="/wishlist"
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-dark hover:bg-gray-1"
              >
                <Heart className="h-4 w-4" />
                ສິນຄ້າທີ່ມັກ
              </Link>
              <Link
                href="/account/settings"
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-dark hover:bg-gray-1"
              >
                <Settings className="h-4 w-4" />
                ຕັ້ງຄ່າ
              </Link>
            </div>
          </aside>

          {/* Main */}
          <div className="space-y-6">
            <form
              onSubmit={handleSubmit((v) => updateMutation.mutate(v))}
              className="rounded-2xl bg-white p-6 shadow-1"
            >
              <h2 className="text-lg font-bold text-dark">ຂໍ້ມູນສ່ວນຕົວ</h2>

              {/* Image upload */}
              <div className="mt-6 flex items-center gap-4">
                <div className="relative h-20 w-20 overflow-hidden rounded-full bg-blue">
                  {(imagePreview || user.image) ? (
                    <Image
                      src={imagePreview || getImageUrl(user.image, "customers")}
                      alt={user.first_name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xl font-bold text-white">
                      {user.first_name?.[0] || "U"}
                    </div>
                  )}
                </div>
                <div>
                  <label className="btn-outline cursor-pointer">
                    <Camera className="h-4 w-4" />
                    ປ່ຽນຮູບ
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                  </label>
                  <p className="mt-2 text-xs text-dark-4">JPG, PNG ບໍ່ເກີນ 5MB</p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="label-field">ຊື່</label>
                  <input className="input-field" {...register("first_name")} />
                </div>
                <div>
                  <label className="label-field">ນາມສະກຸນ</label>
                  <input className="input-field" {...register("last_name")} />
                </div>
                <div className="md:col-span-2">
                  <label className="label-field">ເບີໂທ</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-4" />
                    <input className="input-field pl-10" {...register("phone_number")} />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="btn-primary"
                >
                  {updateMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  ບັນທຶກ
                </button>
              </div>
            </form>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <StatCard
                label="ຄະແນນ"
                value={formatNumber(user.points || 0)}
                icon={Star}
                color="yellow"
              />
              <StatCard
                label="ຄຳສັ່ງຊື້"
                value={stats?.total_orders ?? "0"}
                icon={Package}
                color="blue"
                link="/orders"
              />
              <StatCard
                label="ສິນຄ້າທີ່ມັກ"
                value={wishlistCount}
                icon={Heart}
                color="red"
                link="/wishlist"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, link }: any) {
  const colorClasses: Record<string, string> = {
    yellow: "bg-yellow-light-2 text-yellow-dark-2",
    blue: "bg-blue-light-5 text-blue",
    red: "bg-red-light-6 text-red",
  };
  const Comp: any = link ? Link : "div";
  return (
    <Comp
      {...(link ? { href: link } : {})}
      className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-1"
    >
      <div className={`flex h-12 w-12 items-center justify-center rounded-full ${colorClasses[color]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm text-dark-4">{label}</p>
        <p className="text-2xl font-bold text-dark">{value}</p>
      </div>
    </Comp>
  );
}
