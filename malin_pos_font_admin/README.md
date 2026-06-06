# 🛒 POS Malin Store — Frontend Admin

Frontend Admin Panel ສຳລັບລະບົບ POS Malin Store

## 📦 Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** + **shadcn/ui**
- **Axios** + **TanStack Query** + **Zustand**
- **React Hook Form** + **Zod**
- **Lucide Icons** + **Recharts** + **Framer Motion**
- **Sonner** (Toast notifications)

## 🚀 Installation

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env.local
# ແກ້ NEXT_PUBLIC_API_URL ໃຫ້ກົງກັບ Backend

# 3. Run dev server
npm run dev
```

ເປີດ http://localhost:3000

## 📂 Folder Structure

```
src/
├── api/                # Axios + API endpoints
├── app/
│   ├── (dashboard)/    # Layout group ມີ Sidebar+Topbar
│   │   ├── dashboard/  # ໜ້າຫຼັກ
│   │   ├── sales/
│   │   ├── products/
│   │   └── ...
│   ├── login/          # Login (ບໍ່ມີ Sidebar)
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/             # shadcn components
│   ├── layout/         # Sidebar, Topbar
│   ├── common/         # ComingSoon, Loading
│   └── providers.tsx
├── hooks/
├── lib/                # utils, constants
└── store/              # Zustand stores
```

## 🎨 7 ພາກສ່ວນຫຼັກ

1. **ຂໍ້ມູນພື້ນຖານ** — ສິນຄ້າ, ປະເພດ, ຄັງ, ຫົວໜ່ວຍ
2. **ລະບົບສະມາຊິກ** — ສະໝັກ, ກວດສອບ, ຢືນຢັນ
3. **ນຳສິນຄ້າເຂົ້າ** — ກວດສອບ, ບັນທຶກ
4. **ການສັ່ງຊື້** — ສ້າງ PO, ຮັບ, ຍົກເລີກ
5. **ການຂາຍ** — POS, ບັນທຶກ, ຢືນຢັນ
6. **ຊຳລະເງິນ** — ບັນທຶກ, ຢືນຢັນ
7. **ລາຍງານ** — ຍອດຂາຍ, ສິນຄ້າຂາຍດີ, ລູກຄ້າ, ສະຕັອກ, ນຳເຂົ້າ

## 🔐 Authentication

- JWT Access Token ເກັບໃນ `localStorage`
- Refresh Token ເກັບໃນ `httpOnly cookie`
- Auto refresh token ເມື່ອ 401

## ✅ Features ທີ່ສ້າງແລ້ວ

- ✅ Login (Employee + Customer)
- ✅ Dashboard (Stats + Charts + Recent activities)
- ✅ Sidebar + Topbar (responsive + collapsible)
- ✅ Light/Dark mode
- ✅ JWT interceptor ກັບ auto refresh
- ✅ ວາງໂຄງສ້າງທຸກ menu pages

## 🚧 ຍັງຕ້ອງສ້າງ (Step ຕໍ່ໄປ)

- 📦 Product CRUD pages
- 🏪 Warehouse + Stock pages
- 🛒 POS Sale page
- 📋 Purchase + Request pages
- 📊 Reports pages
- 👥 Employee + Customer pages
