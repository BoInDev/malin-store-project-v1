"use client";

import Link from "next/link";
import {
  ChevronRight,
  Award,
  Users,
  Target,
  Heart,
  Truck,
  Shield,
  Headphones,
  ShoppingBag,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-br from-blue-light-5 to-white py-16">
        <div className="container-custom">
          <nav className="mb-6 flex items-center gap-2 text-sm">
            <Link href="/" className="text-dark-4 hover:text-blue">ໜ້າຫຼັກ</Link>
            <ChevronRight className="h-3 w-3 text-dark-4" />
            <span className="text-dark">ກ່ຽວກັບເຮົາ</span>
          </nav>

          <div className="text-center">
            <h1 className="text-4xl font-bold text-dark md:text-5xl">ກ່ຽວກັບ Malin Store</h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-dark-3">
              ຮ້ານຄ້າອອນລາຍຊັ້ນນຳໃນ ສປປ ລາວ ທີ່ມຸ່ງເນັ້ນຄຸນນະພາບ
              ບໍລິການເປັນເລີດ ແລະ ຄວາມພໍໃຈຂອງລູກຄ້າ
            </p>
          </div>
        </div>
      </div>

      {/* Story */}
      <div className="py-16">
        <div className="container-custom">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:items-center">
            <div>
              <span className="text-sm font-medium text-blue">ເລື່ອງລາວຂອງເຮົາ</span>
              <h2 className="mt-2 text-3xl font-bold text-dark">
                ເລີ່ມຕົ້ນຈາກຄວາມຮັກໃນການບໍລິການ
              </h2>
              <p className="mt-4 text-dark-3">
                Malin Store ໄດ້ກໍ່ຕັ້ງຂຶ້ນເພື່ອຕອບສະໜອງຄວາມຕ້ອງການຂອງລູກຄ້າ
                ໃນຍຸກດິຈິຕອລ ດ້ວຍສິນຄ້າຄຸນນະພາບສູງ ລາຄາທີ່ສົມເຫດສົມຜົນ
                ແລະ ການຈັດສົ່ງທີ່ໄວວາທົ່ວປະເທດ
              </p>
              <p className="mt-3 text-dark-3">
                ເຮົາເຊື່ອວ່າ ການຊື້ສິນຄ້າຄວນເປັນປະສົບການທີ່ດີ
                ບໍ່ວ່າທ່ານຈະຢູ່ໄກສຳໂປ່ດ ເຮົາພ້ອມໃຫ້ບໍລິການທ່ານ
              </p>

              <div className="mt-8 grid grid-cols-3 gap-4">
                <div>
                  <p className="text-3xl font-bold text-blue">10K+</p>
                  <p className="text-sm text-dark-4">ລູກຄ້າ</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-blue">500+</p>
                  <p className="text-sm text-dark-4">ສິນຄ້າ</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-blue">99%</p>
                  <p className="text-sm text-dark-4">ພໍໃຈ</p>
                </div>
              </div>
            </div>

            <div className="aspect-square rounded-3xl bg-gradient-to-br from-blue/20 to-blue-light-2/20 p-8">
              <div className="flex h-full w-full items-center justify-center">
                <ShoppingBag className="h-48 w-48 text-blue/50" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="bg-gray-1 py-16">
        <div className="container-custom">
          <div className="text-center">
            <span className="text-sm font-medium text-blue">ຄຸນຄ່າຂອງເຮົາ</span>
            <h2 className="mt-2 text-3xl font-bold text-dark">ສິ່ງທີ່ເຮົາໃຫ້ຄວາມສຳຄັນ</h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Award, title: "ຄຸນນະພາບ", text: "ສິນຄ້າຄຸນນະພາບສູງທີ່ຄັດສັນແລ້ວ" },
              { icon: Users, title: "ລູກຄ້າເປັນອັນດັບ 1", text: "ຄວາມພໍໃຈລູກຄ້າຄືພາລະກິດຂອງເຮົາ" },
              { icon: Target, title: "ຊື່ສັດ", text: "ໂປ່ງໃສໃນທຸກລາຍການ" },
              { icon: Heart, title: "ບໍລິການໃສ່ໃຈ", text: "ດູແລລູກຄ້າດ້ວຍຄວາມຮັກ" },
            ].map((v, i) => {
              const Icon = v.icon;
              return (
                <div key={i} className="rounded-2xl bg-white p-6 text-center shadow-1">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-light-5 text-blue">
                    <Icon className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 font-bold text-dark">{v.title}</h3>
                  <p className="mt-2 text-sm text-dark-4">{v.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Why us */}
      <div className="py-16">
        <div className="container-custom">
          <div className="text-center">
            <span className="text-sm font-medium text-blue">ເປັນຫຍັງເລືອກເຮົາ</span>
            <h2 className="mt-2 text-3xl font-bold text-dark">ຈຸດແຂງຂອງ Malin Store</h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { icon: Truck, title: "ຈັດສົ່ງໄວ", text: "ຈັດສົ່ງທົ່ວປະເທດ ໄດ້ຮັບໃນ 1-2 ມື້" },
              { icon: Shield, title: "ສິນຄ້າແທ້ 100%", text: "ຮັບປະກັນສິນຄ້າແທ້ ໂດຍກົງຈາກໂຮງງານ" },
              { icon: Headphones, title: "ບໍລິການ 24/7", text: "ທີມງານພ້ອມຊ່ວຍເຫຼືອທຸກເວລາ" },
            ].map((v, i) => {
              const Icon = v.icon;
              return (
                <div key={i} className="rounded-2xl border border-gray-3 p-6">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-dark">{v.title}</h3>
                  <p className="mt-2 text-sm text-dark-3">{v.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-blue py-16 text-white">
        <div className="container-custom text-center">
          <h2 className="text-3xl font-bold">ພ້ອມຈະເລີ່ມຊື້ສິນຄ້າແລ້ວບໍ?</h2>
          <p className="mt-2 text-blue-light-3">ຄົ້ນພົບສິນຄ້າຫຼາກຫຼາຍຈາກເຮົາ</p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-white px-6 py-3 font-medium text-blue hover:bg-blue-light-5"
          >
            <ShoppingBag className="h-5 w-5" />
            ເລີ່ມຊື້ເລີຍ
          </Link>
        </div>
      </div>
    </div>
  );
}
