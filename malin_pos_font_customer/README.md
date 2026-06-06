# Malin Store — Customer Frontend

ເວັບໄຊ້ລູກຄ້າ (E-commerce) ສຳລັບ POS Malin Store ສ້າງດ້ວຍ Next.js 14 + TypeScript + Tailwind CSS

## 🚀 ເທັກໂນໂລຊີ

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 3.4
- **State Management**: Zustand (ມີ persist)
- **Data Fetching**: TanStack Query (React Query) v5
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios (ມີ JWT auto-refresh)
- **Animation**: Framer Motion
- **Icons**: Lucide React
- **Notifications**: Sonner
- **Slider**: Swiper

## 📦 ການຕິດຕັ້ງ

```bash
# 1. ຕິດຕັ້ງ dependencies
npm install

# 2. ສ້າງ .env.local
cp .env.example .env.local

# 3. ແກ້ຄ່າໃນ .env.local
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=Malin Store

# 4. Run dev server
npm run dev
```

ເປີດ http://localhost:3000

## 📁 ໂຄງສ້າງໂປຣເຈັກ

```
src/
├── api/                    # API client (axios + endpoints)
│   ├── axios.ts           # Axios instance ມີ interceptor
│   └── index.ts           # Exported APIs
│
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout (Header + Footer + Providers)
│   ├── page.tsx           # ໜ້າຫຼັກ (Home)
│   ├── globals.css        # Global styles
│   ├── loading.tsx        # Loading UI
│   ├── not-found.tsx      # 404 page
│   │
│   ├── signin/page.tsx    # ເຂົ້າສູ່ລະບົບ
│   ├── signup/page.tsx    # ສະໝັກສະມາຊິກ
│   │
│   ├── products/
│   │   ├── page.tsx       # ລາຍການສິນຄ້າ (Shop with sidebar)
│   │   └── [id]/page.tsx  # ລາຍລະອຽດສິນຄ້າ
│   │
│   ├── categories/
│   │   └── page.tsx       # ປະເພດສິນຄ້າທັງໝົດ
│   │
│   ├── cart/page.tsx      # ກະຕ່າສິນຄ້າ
│   ├── checkout/page.tsx  # ຊຳລະເງິນ
│   ├── wishlist/page.tsx  # ສິນຄ້າທີ່ມັກ
│   │
│   ├── orders/
│   │   ├── page.tsx       # ປະຫວັດການສັ່ງຊື້
│   │   └── [id]/page.tsx  # ລາຍລະອຽດຄຳສັ່ງຊື້
│   │
│   ├── account/
│   │   ├── page.tsx       # ໂປຣໄຟລ໌
│   │   └── settings/page.tsx  # ປ່ຽນລະຫັດຜ່ານ
│   │
│   ├── about/page.tsx     # ກ່ຽວກັບເຮົາ
│   └── contact/page.tsx   # ຕິດຕໍ່
│
├── components/
│   ├── providers.tsx      # QueryClient + Toaster
│   │
│   ├── Layout/
│   │   ├── Header.tsx     # ສ່ວນຫົວ (Logo, Search, Cart, User menu)
│   │   └── Footer.tsx     # ສ່ວນລຸ່ມ (Newsletter, Links, Contact)
│   │
│   ├── Common/
│   │   └── ProductCard.tsx  # Card ສິນຄ້າ ໃຊ້ໄດ້ຫຼາຍບ່ອນ
│   │
│   └── Home/              # Sections ໃນໜ້າຫຼັກ
│       ├── Hero.tsx
│       ├── Categories.tsx
│       ├── BestSellers.tsx
│       ├── PromoBanner.tsx
│       ├── NewArrivals.tsx
│       └── Testimonials.tsx
│
├── lib/
│   └── utils.ts           # Utility functions (cn, formatCurrency, etc.)
│
└── store/                  # Zustand stores
    ├── auth.store.ts      # ການຢືນຢັນຕົວຕົນ
    ├── cart.store.ts      # ກະຕ່າສິນຄ້າ (persisted)
    └── wishlist.store.ts  # ສິນຄ້າທີ່ມັກ (persisted)
```

## 🎨 ສີຫຼັກ

ໃຊ້ສະຄີມສີດຽວກັບ Admin frontend:

- **Primary**: `#3C50E0` (blue)
- **Dark**: `#1C274C`
- **Success**: `#22AD5C` (green)
- **Danger**: `#F23030` (red)
- **Warning**: `#FBBF24` (yellow)

## 🌐 ການເຊື່ອມຕໍ່ກັບ Backend

ເວັບນີ້ຕ້ອງມີ Backend ແລ່ນຢູ່ http://localhost:5000

ໃຊ້ JWT Authentication:
- **Access Token**: ເກັບໃນ localStorage (key: `customerAccessToken`)
- **Refresh Token**: ເກັບໃນ httpOnly cookie (auto)
- ມີ axios interceptor ສຳລັບ auto-refresh

## 🛒 ຄຸນສົມບັດຫຼັກ

- ✅ ໜ້າຫຼັກສະຕາຍ E-commerce ສະໄໝໃໝ່
- ✅ ຄົ້ນຫາ + ກັ່ນຕອງ + ຮຽງລຳດັບສິນຄ້າ
- ✅ ກະຕ່າສິນຄ້າ (persist ໃນ localStorage)
- ✅ ສິນຄ້າທີ່ມັກ (Wishlist)
- ✅ ຊຳລະເງິນ (Cash, ໂອນທະນາຄານ, QR)
- ✅ ປະຫວັດການສັ່ງຊື້ + ລາຍລະອຽດ
- ✅ ຈັດການໂປຣໄຟລ໌ + ຄະແນນສະສົມ
- ✅ ປ່ຽນລະຫັດຜ່ານ
- ✅ Responsive ທັງມືຖື + Tablet + Desktop
- ✅ ສະຕາຍສີຟ້າ-ຂາວ ສະອາດທັນສະໄໝ
- ✅ Animations ລື່ນໄຫຼ (Framer Motion)
- ✅ ຮອງຮັບພາສາລາວ ດ້ວຍ Noto Sans Lao font

## 📱 Responsive Breakpoints

- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

## 🔧 Build & Deploy

```bash
# Build
npm run build

# Run production
npm start
```

## 📝 ໝາຍເຫດ

- ໝາຍວ່າ Backend ຕ້ອງເປີດ CORS ໃຫ້ frontend domain
- ຕ້ອງມີ refresh token endpoint: `POST /api/auth/refresh-token`
- ຕ້ອງມີ default customer role (role_id=5)

---

© 2026 Malin Store. All rights reserved.
