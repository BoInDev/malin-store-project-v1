"use client";

import Link from "next/link";
import { ArrowRight, Tag, Truck } from "lucide-react";

export function PromoBanner() {
  return (
    <section className="py-12">
      <div className="container-custom">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue to-blue-dark p-8 text-white">
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
            <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-white/5" />
            <div className="relative">
              <Tag className="mb-4 h-10 w-10" />
              <p className="text-sm uppercase tracking-wider">ໂປຣໂມຊັນພິເສດ</p>
              <h3 className="mt-2 text-3xl font-bold">ຫຼຸດສູງສຸດ 50%</h3>
              <p className="mt-2 text-blue-light-3">ສຳລັບສິນຄ້າທີ່ເລືອກໄວ້ ຈົນກວ່າຈະໝົດ</p>
              <Link
                href="/products?promo=1"
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-medium text-blue hover:bg-blue-light-5"
              >
                ຊື້ດຽວນີ້
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-yellow-dark to-orange p-8 text-white">
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
            <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-white/5" />
            <div className="relative">
              <Truck className="mb-4 h-10 w-10" />
              <p className="text-sm uppercase tracking-wider">ຈັດສົ່ງຟຣີ</p>
              <h3 className="mt-2 text-3xl font-bold">ສຳລັບການຊື້ເກີນ 500K</h3>
              <p className="mt-2 text-yellow-light-1">ສົ່ງທົ່ວປະເທດ ຮັບໄດ້ໃນ 1-2 ມື້</p>
              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-medium text-orange hover:bg-yellow-light-2"
              >
                ເບິ່ງສິນຄ້າ
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
