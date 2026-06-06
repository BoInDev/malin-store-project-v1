"use client";

import Link from "next/link";
import { ArrowLeft, Home, ShoppingBag } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-gray-1 py-16">
      <div className="container-custom text-center">
        <h1 className="text-9xl font-bold text-blue">404</h1>
        <h2 className="mt-4 text-2xl font-bold text-dark md:text-3xl">ບໍ່ພົບໜ້າທີ່ຊອກຫາ</h2>
        <p className="mt-2 text-dark-4">
          ໜ້ານີ້ອາດຈະຖືກຍ້າຍ ຫຼື ບໍ່ມີຢູ່ແລ້ວ
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            <Home className="h-4 w-4" />
            ກັບໄປໜ້າຫຼັກ
          </Link>
          <Link href="/products" className="btn-outline">
            <ShoppingBag className="h-4 w-4" />
            ເບິ່ງສິນຄ້າ
          </Link>
        </div>
      </div>
    </div>
  );
}
