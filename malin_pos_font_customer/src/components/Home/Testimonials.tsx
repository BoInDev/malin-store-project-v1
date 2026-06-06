"use client";

import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "ບຸນມາ ຈັນທະວົງ",
    role: "ລູກຄ້າປະຈຳ",
    avatar: "ບ",
    rating: 5,
    text: "ບໍລິການດີຫຼາຍ ສິນຄ້າຕົງເວລາ ສົ່ງໄວ ຮ້ານນີ້ໝັ້ນໃຈໄດ້",
  },
  {
    name: "ດາວ ແສງສຸລິ",
    role: "ນັກຊື້ອອນລາຍ",
    avatar: "ດ",
    rating: 5,
    text: "ສິນຄ້າຄຸນນະພາບດີ ລາຄາສົມເຫດສົມຜົນ ແນະນຳເລີຍ!",
  },
  {
    name: "ແສງ ສຸວັນນະລາດ",
    role: "ລູກຄ້າ VIP",
    avatar: "ແ",
    rating: 5,
    text: "ຮ້ານນີ້ມີສິນຄ້າຫຼາກຫຼາຍ ບໍລິການລູກຄ້າດີຫຼາຍ ຕອບໄວ",
  },
];

export function Testimonials() {
  return (
    <section className="bg-gray-1 py-12">
      <div className="container-custom">
        <div className="mb-8 text-center">
          <span className="section-title justify-center text-blue">
            <Quote className="h-4 w-4" />
            ຄຳນິຍົມຈາກລູກຄ້າ
          </span>
          <h2 className="mt-1 text-2xl font-bold text-dark md:text-3xl">
            ສິ່ງທີ່ລູກຄ້າເວົ້າເຖິງເຮົາ
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="rounded-2xl bg-white p-6 shadow-1 transition hover:shadow-3"
            >
              <div className="flex items-center gap-1 text-yellow">
                {[...Array(t.rating)].map((_, j) => (
                  <Star key={j} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 text-dark-2">&quot;{t.text}&quot;</p>
              <div className="mt-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue text-lg font-bold text-white">
                  {t.avatar}
                </div>
                <div>
                  <p className="font-semibold text-dark">{t.name}</p>
                  <p className="text-sm text-dark-4">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
