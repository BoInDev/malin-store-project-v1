"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Sparkles, Store } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { menuItems, type MenuItem } from "./menu-config";
import { useSidebarStore } from "@/store/sidebar.store";
import { useAuthStore } from "@/store/auth.store";
import { usePermissions } from "@/hooks/usePermissions";

interface SidebarProps {
  mobile?: boolean;
  onNavigate?: () => void;
}

export function Sidebar({ mobile = false, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const collapsed = useSidebarStore((s) => s.collapsed) && !mobile;
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role_id === 1;
  const { can, loaded } = usePermissions();

  // ກວດວ່າ item (leaf) ຄວນສະແດງຫຼືບໍ່
  const isItemVisible = (permissionPage?: string) => {
    if (!permissionPage) return true;       // ບໍ່ມີ permission mapping — ສະແດງສະເໝີ
    if (!loaded) return true;               // ຍັງ load ບໍ່ທັນ — ຊ່ອນທັງໝົດ = bad UX, ດີກວ່າສະແດງ
    return can(permissionPage, "view");
  };

  const visibleItems = menuItems
    .filter((item) => {
      if (item.adminOnly && !isAdmin) return false;
      // ສຳລັບ leaf item (ບໍ່ມີ children)
      if (!item.children) return isItemVisible(item.permissionPage);
      // ສຳລັບ parent item: ສະແດງຖ້າ child ຢ່າງໜ້ອຍ 1 ອັນ visible
      const visibleChildren = item.children.filter(
        (c) => (!c.adminOnly || isAdmin) && isItemVisible(c.permissionPage)
      );
      return visibleChildren.length > 0;
    })
    .map((item) => ({
      ...item,
      children: item.children?.filter(
        (c) => (!c.adminOnly || isAdmin) && isItemVisible(c.permissionPage)
      ),
    }));

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300",
        mobile ? "w-full" : collapsed ? "w-[80px]" : "w-[260px]"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-center border-b px-4">
        <Link href="/dashboard" onClick={onNavigate} className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
            <Store className="h-5 w-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-base font-bold leading-none">Malin POS</span>
              <span className="text-xs text-muted-foreground">Admin</span>
            </div>
          )}
        </Link>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {visibleItems.map((item) => (
            <SidebarItem
              key={item.href}
              item={item}
              pathname={pathname}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </nav>

      {/* Promo card */}
      {!collapsed && (
        <div className="m-3 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 p-4 text-white">
          <div className="mb-2 flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-semibold">Malin POS</span>
          </div>
          <p className="mb-3 text-xs text-white/70">
            ຈັດການການຂາຍ, ສະຕັອກ, ແລະ ຊຳລະເງິນ ຄົບໃນບ່ອນດຽວ
          </p>
          <Button size="sm" variant="secondary" className="w-full">
            ເບິ່ງລາຍລະອຽດ
          </Button>
        </div>
      )}
    </aside>
  );
}

// ============================================
// Sidebar Item
// ============================================
function SidebarItem({
  item,
  pathname,
  collapsed,
  onNavigate,
}: {
  item: MenuItem;
  pathname: string;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  const hasChildren = !!item.children?.length;
  const isActive =
    pathname === item.href ||
    (item.children?.some((c) => pathname.startsWith(c.href)) ?? false);
  const [open, setOpen] = useState(isActive);

  if (hasChildren && !collapsed) {
    return (
      <li>
        <button
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
            isActive
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          )}
        >
          <span className="flex items-center gap-3">
            <Icon className="h-[18px] w-[18px]" />
            {item.title}
          </span>
          <ChevronDown
            className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
          />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="ml-7 mt-1 space-y-0.5 overflow-hidden border-l pl-3"
            >
              {item.children!.map((child) => {
                const active = pathname === child.href;
                return (
                  <li key={child.href}>
                    <Link
                      href={child.href}
                      onClick={onNavigate}
                      className={cn(
                        "block rounded-md px-3 py-1.5 text-sm transition-colors",
                        active
                          ? "font-medium text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {child.title}
                    </Link>
                  </li>
                );
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={item.href}
        onClick={onNavigate}
        title={collapsed ? item.title : undefined}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
          collapsed && "justify-center",
          isActive
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-accent hover:text-foreground"
        )}
      >
        <Icon className="h-[18px] w-[18px] shrink-0" />
        {!collapsed && <span>{item.title}</span>}
      </Link>
    </li>
  );
}
