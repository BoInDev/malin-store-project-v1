import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Truck,
  BarChart3,
  Users,
  Warehouse,
  Settings,
  Bell,
  ShoppingBag,
  Wallet,
  DollarSign,
  Store,
  type LucideIcon,
} from "lucide-react";

export interface ChildMenuItem {
  title: string;
  href: string;
  adminOnly?: boolean;
  /** page_title_file_name in DB — used for permission check */
  permissionPage?: string;
}

export interface MenuItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  adminOnly?: boolean;
  /** page_title_file_name in DB — used for permission check on leaf items */
  permissionPage?: string;
  children?: ChildMenuItem[];
}

export const menuItems: MenuItem[] = [
  {
    title: "ໜ້າຫຼັກ",
    href: "/dashboard",
    icon: LayoutDashboard,
    permissionPage: "/dashboard",
  },
  {
    title: "ການຂາຍ",
    href: "/sales",
    icon: ShoppingCart,
    children: [
      { title: "POS / ຂາຍສິນຄ້າ", href: "/sales/pos",     permissionPage: "/sales/pos" },
      { title: "ປະຫວັດການຂາຍ",      href: "/sales/history", permissionPage: "/sales/history" },
      { title: "ຄືນເງິນ",            href: "/refunds",       permissionPage: "/refunds" },
      { title: "ກະຂອງຂ້ອຍ",         href: "/my-shift",      permissionPage: "/my-shift" },
    ],
  },
  {
    title: "ສິນຄ້າ",
    href: "/products",
    icon: Package,
    children: [
      { title: "ລາຍການສິນຄ້າ", href: "/products",   permissionPage: "/products" },
      { title: "ປະເພດສິນຄ້າ",   href: "/categories", permissionPage: "/master/categories" },
      { title: "ຫົວໜ່ວຍ",        href: "/pack-types", permissionPage: "/master/pack-types" },
    ],
  },
  {
    title: "ຄັງສິນຄ້າ",
    href: "/warehouses",
    icon: Warehouse,
    children: [
      { title: "ຈັດການຄັງ",    href: "/warehouses",  permissionPage: "/warehouse" },
      { title: "ສະຕັອກ",       href: "/stocks",       permissionPage: "/warehouse/stocks" },
      { title: "ການເຄື່ອນໄຫວ", href: "/movements",    permissionPage: "/warehouse/movements" },
      { title: "ໂອນສິນຄ້າ",    href: "/requests",     permissionPage: "/requests" },
      { title: "ນັບສະຕັອກ",    href: "/stock-takes",  permissionPage: "/stock-takes" },
      { title: "ໃກ້ໝົດອາຍຸ",   href: "/expiry-management", permissionPage: "/expiry-management" },
    ],
  },
  {
    title: "ສັ່ງຊື້",
    href: "/purchases",
    icon: Truck,
    children: [
      { title: "ສ້າງໃບສັ່ງຊື້",  href: "/purchases/new", permissionPage: "/purchases" },
      { title: "ລາຍການສັ່ງຊື້", href: "/purchases",     permissionPage: "/purchases" },
      { title: "ຜູ້ສະໜອງ",       href: "/suppliers",     permissionPage: "/suppliers" },
    ],
  },
  {
    title: "ສະມາຊິກ",
    href: "/members",
    icon: Users,
    children: [
      { title: "ລູກຄ້າ",             href: "/customers",   permissionPage: "/users/customers" },
      { title: "ພະນັກງານ",           href: "/employees",   permissionPage: "/users/employees" },
      { title: "Roles & Permissions", href: "/permissions", permissionPage: "/users/roles", adminOnly: true },
    ],
  },
  {
    title: "ຄຳສັ່ງຊື້ລູກຄ້າ",
    href: "/customer-orders",
    icon: ShoppingBag,
    permissionPage: "/customer-orders",
  },
  {
    title: "Cash Float / Shift",
    href: "/cash-float",
    icon: Wallet,
    permissionPage: "/cash-float",
  },
  {
    title: "ລາຍງານ",
    href: "/reports",
    icon: BarChart3,
    children: [
      { title: "ຍອດຂາຍ",       href: "/reports/sales",        permissionPage: "/reports/sales" },
      { title: "ສິນຄ້າຂາຍດີ",  href: "/reports/top-products",  permissionPage: "/reports/top-products" },
      { title: "ສິນຄ້າໃນສາງ",  href: "/reports/stock",         permissionPage: "/reports/stock" },
      { title: "ການນຳເຂົ້າ",   href: "/reports/purchases",     permissionPage: "/reports/purchases" },
    ],
  },
  {
    title: "ລາຄາ & ໂປຣໂມ",
    href: "/price-management",
    icon: DollarSign,
    children: [
      { title: "ຕັ້ງລາຄາ",    href: "/price-management", permissionPage: "/price-management" },
      { title: "ໂປຣໂມຊັ່ນ",   href: "/promotions",        permissionPage: "/promotions" },
    ],
  },
  {
    title: "ການແຈ້ງເຕືອນ",
    href: "/alerts",
    icon: Bell,
    permissionPage: "/alerts",
  },
  {
    title: "ສາຂາ",
    href: "/branches",
    icon: Store,
    permissionPage: "/location/branches",
    adminOnly: true,
  },
  {
    title: "ຕັ້ງຄ່າ",
    href: "/settings-system",
    icon: Settings,
    adminOnly: true,
    children: [
      { title: "ບົດບາດ",  href: "/roles",     permissionPage: "/users/roles",      adminOnly: true },
      { title: "ຕຳແໜ່ງ", href: "/positions", permissionPage: "/master/positions",  adminOnly: true },
      { title: "ພະແນກ",  href: "/departs",   permissionPage: "/master/departs",   adminOnly: true },
    ],
  },
];
