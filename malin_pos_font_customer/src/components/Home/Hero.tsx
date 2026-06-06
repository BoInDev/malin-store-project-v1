"use client";

import Link from "next/link";
import { ArrowRight, Sparkles, ShoppingBag, Truck, Shield, Headphones } from "lucide-react";
import { motion } from "framer-motion";

export function Hero() {
  return (
    <section className="bg-gradient-to-br from-blue-light-5 via-white to-blue-light-4">
      <div className="container-custom py-12 md:py-20">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-blue/20 bg-blue/5 px-4 py-1.5 text-sm text-blue">
              <Sparkles className="h-4 w-4" />
              ໂປຣໂມຊັນພິເສດ ລຸດສູງສຸດ 50%
            </div>
            <h1 className="mt-4 text-4xl font-bold leading-tight text-dark md:text-5xl lg:text-6xl">
              ສິນຄ້າຄຸນນະພາບ
              <br />
              <span className="bg-gradient-to-r from-blue to-blue-light-2 bg-clip-text text-transparent">
                Malin Store
              </span>
            </h1>
            <p className="mt-4 max-w-lg text-lg text-dark-3">
              ຮ້ານຄ້າອອນລາຍຊັ້ນນຳ ສິນຄ້າຫຼາກຫຼາຍ ລາຄາດີ ຈັດສົ່ງໄວທົ່ວປະເທດ
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary">
                <ShoppingBag className="h-5 w-5" />
                ເລີ່ມຊື້ເລີຍ
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/categories" className="btn-outline">
                ເບິ່ງປະເພດ
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-gray-3 pt-6">
              <div>
                <p className="text-2xl font-bold text-dark">10K+</p>
                <p className="text-sm text-dark-4">ລູກຄ້າ</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-dark">500+</p>
                <p className="text-sm text-dark-4">ສິນຄ້າ</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-dark">99%</p>
                <p className="text-sm text-dark-4">ພໍໃຈ</p>
              </div>
            </div>
          </motion.div>

          {/* Right image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="aspect-square w-full max-w-lg rounded-3xl bg-gradient-to-br from-blue/20 to-blue-light-2/20 p-8 backdrop-blur">
              <div className="flex h-full w-full items-center justify-center">
                <ShoppingBag className="h-48 w-48 text-blue/50" />
              </div>
            </div>
            {/* Floating cards */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -left-4 top-10 rounded-xl bg-white p-3 shadow-3"
            >
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-light-6 text-green">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-dark">ສົ່ງຟຣີ</p>
                  <p className="text-xs text-dark-4">ສຳລັບການຊື້ເກີນ 500K</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 3, repeat: Infinity, delay: 1 }}
              className="absolute -right-4 bottom-10 rounded-xl bg-white p-3 shadow-3"
            >
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-light-2 text-yellow-dark">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-dark">ຮັບປະກັນ</p>
                  <p className="text-xs text-dark-4">ສິນຄ້າແທ້ 100%</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Features Bar */}
      <div className="border-t border-gray-3 bg-white">
        <div className="container-custom py-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Feature icon={Truck} title="ສົ່ງໄວທົ່ວປະເທດ" description="ຮັບໄດ້ໃນ 1-2 ມື້" />
            <Feature icon={Shield} title="ສິນຄ້າຮັບປະກັນ" description="ສິນຄ້າແທ້ 100%" />
            <Feature icon={Headphones} title="ບໍລິການ 24/7" description="ພ້ອມໃຫ້ບໍລິການ" />
            <Feature icon={Sparkles} title="ໂປຣໂມຊັນພິເສດ" description="ລຸດແຮງທຸກວັນ" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Feature({ icon: Icon, title, description }: any) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-light-5 text-blue">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="font-semibold text-dark">{title}</p>
        <p className="text-sm text-dark-4">{description}</p>
      </div>
    </div>
  );
}
