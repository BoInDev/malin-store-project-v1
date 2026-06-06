"use client";

import Link from "next/link";
import {
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Youtube,
  Send,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      toast.success("ສະໝັກສຳເລັດ! ຈະສົ່ງຂ່າວສານໃຫ້ທ່ານ");
      setEmail("");
    }
  };

  return (
    <footer className="bg-dark text-white">
      {/* Newsletter */}
      <div className="border-b border-white/10">
        <div className="container-custom py-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-xl font-bold">ຮັບຂ່າວສານໃໝ່ສຸດ</h3>
              <p className="mt-1 text-sm text-meta-5">
                ສະໝັກຮັບຂ່າວສານ ແລະ ໂປຣໂມຊັນພິເສດ
              </p>
            </div>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ອີເມລຂອງທ່ານ"
                className="flex-1 rounded-md border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-meta-5 outline-none focus:border-blue-light"
              />
              <button
                type="submit"
                className="flex items-center gap-2 rounded-md bg-blue px-6 py-3 font-medium hover:bg-blue-light"
              >
                <Send className="h-4 w-4" />
                ສະໝັກ
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* About */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue">
                <span className="text-lg font-bold">M</span>
              </div>
              <div>
                <h2 className="font-bold">Malin Store</h2>
                <p className="text-xs text-meta-5">ຮ້ານຄ້າອອນລາຍ</p>
              </div>
            </div>
            <p className="text-sm text-meta-5">
              ສິນຄ້າຄຸນນະພາບສູງ, ບໍລິການເປັນເລີດ, ຈັດສົ່ງໄວທົ່ວປະເທດ
            </p>
            <div className="mt-4 flex gap-2">
              <a href="#" className="flex h-10 w-10 items-center justify-center rounded-md bg-white/10 hover:bg-blue">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#" className="flex h-10 w-10 items-center justify-center rounded-md bg-white/10 hover:bg-blue">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#" className="flex h-10 w-10 items-center justify-center rounded-md bg-white/10 hover:bg-blue">
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="mb-4 font-semibold">ບັນຊີ</h3>
            <ul className="space-y-2 text-sm text-meta-5">
              <li><Link href="/account" className="hover:text-white">ໂປຣໄຟລ໌</Link></li>
              <li><Link href="/orders" className="hover:text-white">ຄຳສັ່ງຊື້</Link></li>
              <li><Link href="/wishlist" className="hover:text-white">ສິນຄ້າທີ່ມັກ</Link></li>
              <li><Link href="/cart" className="hover:text-white">ກະຕ່າສິນຄ້າ</Link></li>
              <li><Link href="/signin" className="hover:text-white">ເຂົ້າສູ່ລະບົບ</Link></li>
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="mb-4 font-semibold">ຊ່ວຍເຫຼືອ</h3>
            <ul className="space-y-2 text-sm text-meta-5">
              <li><Link href="/about" className="hover:text-white">ກ່ຽວກັບເຮົາ</Link></li>
              <li><Link href="/contact" className="hover:text-white">ຕິດຕໍ່</Link></li>
              <li><Link href="/products" className="hover:text-white">ສິນຄ້າທັງໝົດ</Link></li>
              <li><Link href="/categories" className="hover:text-white">ປະເພດສິນຄ້າ</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 font-semibold">ຕິດຕໍ່ເຮົາ</h3>
            <ul className="space-y-3 text-sm text-meta-5">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-light" />
                ນະຄອນຫຼວງວຽງຈັນ, ສປປ ລາວ
              </li>
              <li>
                <a href="tel:020-12345678" className="flex items-center gap-2 hover:text-white">
                  <Phone className="h-4 w-4 text-blue-light" />
                  020-12345678
                </a>
              </li>
              <li>
                <a href="mailto:info@malinstore.la" className="flex items-center gap-2 hover:text-white">
                  <Mail className="h-4 w-4 text-blue-light" />
                  info@malinstore.la
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container-custom flex flex-col items-center justify-between gap-2 py-4 text-sm text-meta-5 sm:flex-row">
          <p>© {new Date().getFullYear()} Malin Store. ສະຫງວນລິຂະສິດ.</p>
          <div className="flex items-center gap-4">
            <span>ຮັບຊຳລະຜ່ານ:</span>
            <span className="rounded bg-white/10 px-2 py-1 text-xs">BCEL One</span>
            <span className="rounded bg-white/10 px-2 py-1 text-xs">JDB</span>
            <span className="rounded bg-white/10 px-2 py-1 text-xs">LDB</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
