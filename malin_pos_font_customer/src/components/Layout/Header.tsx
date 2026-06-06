"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Phone,
  Mail,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Package,
  Settings,
  Star,
  MapPin,
} from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";
import { useWishlistStore } from "@/store/wishlist.store";
import { authApi } from "@/api";
import { toast } from "sonner";
import { formatNumber } from "@/lib/utils";

export function Header() {
  const router = useRouter();
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const cartCount = useCartStore((s) => s.totalItems());
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const displayCartCount = mounted ? cartCount : 0;
  const displayWishlistCount = mounted ? wishlistCount : 0;

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (e) {} 
    clearAuth();
    toast.success("ອອກຈາກລະບົບແລ້ວ");
    router.push("/");
    setUserMenuOpen(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setMobileOpen(false);
    }
  };

  const navLinks = [
    { label: "ໜ້າຫຼັກ", href: "/" },
    { label: "ສິນຄ້າທັງໝົດ", href: "/products" },
    { label: "ປະເພດສິນຄ້າ", href: "/categories" },
    { label: "ກ່ຽວກັບເຮົາ", href: "/about" },
    { label: "ຕິດຕໍ່", href: "/contact" },
  ];

  return (
    <header className={`sticky top-0 z-50 w-full bg-white transition-all ${scrolled ? "shadow-md" : ""}`}>
      {/* Top bar */}
      <div className="hidden border-b border-gray-3 bg-gray-1 lg:block">
        <div className="container-custom py-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6 text-custom-sm text-dark-3">
              <a href="tel:020-12345678" className="flex items-center gap-2 hover:text-blue">
                <Phone className="h-4 w-4" />
                020-12345678
              </a>
              <a href="mailto:info@malinstore.la" className="flex items-center gap-2 hover:text-blue">
                <Mail className="h-4 w-4" />
                info@malinstore.la
              </a>
            </div>
            <div className="flex items-center gap-4 text-custom-sm text-dark-3">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                ນະຄອນຫຼວງວຽງຈັນ
              </span>
              <span>•</span>
              <span>ສົ່ງຟຣີສຳລັບການຊື້ເກີນ 500,000 ກີບ</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="border-b border-gray-3">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue">
                <span className="text-lg font-bold text-white">M</span>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold text-dark">Malin Store</h1>
                <p className="text-xs text-dark-4">ຮ້ານຄ້າອອນລາຍ</p>
              </div>
            </Link>

            {/* Search bar (desktop) */}
            <form onSubmit={handleSearch} className="hidden flex-1 max-w-2xl lg:block">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-dark-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ຄົ້ນຫາສິນຄ້າ..."
                  className="w-full rounded-md border border-gray-3 bg-gray-1 py-3 pl-12 pr-24 outline-none focus:border-blue"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-dark"
                >
                  ຄົ້ນຫາ
                </button>
              </div>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Mobile search */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="rounded-md p-2.5 text-dark hover:bg-gray-1 lg:hidden"
              >
                <Search className="h-5 w-5" />
              </button>

              {/* Wishlist */}
              <Link href="/wishlist" className="relative rounded-md p-2.5 text-dark hover:bg-gray-1">
                <Heart className="h-5 w-5" />
                {displayWishlistCount > 0 && (
                  <span className="absolute -right-0 -top-0 flex h-5 w-5 items-center justify-center rounded-full bg-red text-[10px] font-bold text-white">
                    {displayWishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link href="/cart" className="relative rounded-md p-2.5 text-dark hover:bg-gray-1">
                <ShoppingCart className="h-5 w-5" />
                {displayCartCount > 0 && (
                  <span className="absolute -right-0 -top-0 flex h-5 w-5 items-center justify-center rounded-full bg-blue text-[10px] font-bold text-white">
                    {displayCartCount}
                  </span>
                )}
              </Link>

              {/* User menu */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 rounded-md p-2 hover:bg-gray-1"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue text-sm font-medium text-white">
                      {user?.first_name?.[0] || "U"}
                    </div>
                    <div className="hidden text-left lg:block">
                      <p className="text-xs text-dark-4">ສະບາຍດີ</p>
                      <p className="text-sm font-medium text-dark line-clamp-1">{user?.first_name}</p>
                    </div>
                    <ChevronDown className="hidden h-4 w-4 text-dark-4 lg:block" />
                  </button>

                  {userMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setUserMenuOpen(false)}
                      />
                      <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-gray-3 bg-white shadow-3">
                        <div className="border-b border-gray-3 p-4">
                          <p className="font-semibold text-dark">{user?.first_name} {user?.last_name}</p>
                          <p className="text-sm text-dark-4">{user?.phone_number}</p>
                          <div className="mt-2 flex items-center gap-1 text-yellow-dark">
                            <Star className="h-4 w-4 fill-current" />
                            <span className="text-sm font-medium">
                              {formatNumber(user?.points || 0)} ຄະແນນ
                            </span>
                          </div>
                        </div>
                        <div className="p-2">
                          <MenuLink href="/account" icon={User} onClick={() => setUserMenuOpen(false)}>
                            ໂປຣໄຟລ໌
                          </MenuLink>
                          <MenuLink href="/orders" icon={Package} onClick={() => setUserMenuOpen(false)}>
                            ຄຳສັ່ງຊື້ຂອງຂ້ອຍ
                          </MenuLink>
                          <MenuLink href="/account/settings" icon={Settings} onClick={() => setUserMenuOpen(false)}>
                            ຕັ້ງຄ່າ
                          </MenuLink>
                          <button
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-red hover:bg-red-light-6"
                          >
                            <LogOut className="h-4 w-4" />
                            ອອກຈາກລະບົບ
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="hidden items-center gap-2 sm:flex">
                  <Link
                    href="/signin"
                    className="rounded-md px-4 py-2 text-sm font-medium text-dark hover:text-blue"
                  >
                    ເຂົ້າສູ່ລະບົບ
                  </Link>
                  <Link
                    href="/signup"
                    className="rounded-md bg-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-dark"
                  >
                    ສະໝັກສະມາຊິກ
                  </Link>
                </div>
              )}

              {/* Mobile menu */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="rounded-md p-2.5 text-dark hover:bg-gray-1 lg:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile search */}
          {searchOpen && (
            <form onSubmit={handleSearch} className="mt-3 lg:hidden">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-dark-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ຄົ້ນຫາ..."
                  className="w-full rounded-md border border-gray-3 py-2.5 pl-10 pr-4 outline-none focus:border-blue"
                  autoFocus
                />
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="hidden border-b border-gray-3 bg-white lg:block">
        <div className="container-custom">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block px-4 py-3 text-sm font-medium text-dark transition hover:text-blue"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="border-t border-gray-3 bg-white lg:hidden">
          <div className="container-custom py-4">
            {!isAuthenticated && (
              <div className="mb-4 flex gap-2">
                <Link
                  href="/signin"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-md border border-blue py-2 text-center text-sm font-medium text-blue"
                >
                  ເຂົ້າສູ່ລະບົບ
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-md bg-blue py-2 text-center text-sm font-medium text-white"
                >
                  ສະໝັກສະມາຊິກ
                </Link>
              </div>
            )}
            <ul className="space-y-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-md px-4 py-2.5 text-dark hover:bg-gray-1"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}

function MenuLink({
  href,
  icon: Icon,
  children,
  onClick,
}: {
  href: string;
  icon: any;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-dark hover:bg-gray-1"
    >
      <Icon className="h-4 w-4" />
      {children}
    </Link>
  );
}
