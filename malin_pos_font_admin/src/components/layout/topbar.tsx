"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  Sun,
  Moon,
  Check,
  Trash2,
  AlertTriangle,
  Info,
  CheckCircle,
  XCircle,
  ShoppingBag,
  Clock,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Sidebar } from "./sidebar";
import { useAuthStore } from "@/store/auth.store";
import { useSidebarStore } from "@/store/sidebar.store";
import { usePermissionStore } from "@/store/permission.store";
import { authApi } from "@/api/auth.api";
import { getImageUrl, cn } from "@/lib/utils";
import { useNotifications, type Notification } from "@/hooks/use-notifications";
import {
  useCustomerOrdersNotifications,
  requestNotificationPermission,
} from "@/hooks/use-customer-orders-notifications";
import { useAdminSocketNotifications } from "@/hooks/use-admin-socket-notifications";

export function Topbar() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const clearPermissions = usePermissionStore((s) => s.clearPermissions);
  const toggleCollapsed = useSidebarStore((s) => s.toggleCollapsed);
  const { theme, setTheme } = useTheme();
  const { notifications, unreadCount, markAsRead, markAllAsRead, removeNotification } =
    useNotifications();
  const { pendingCount } = useCustomerOrdersNotifications();
  useAdminSocketNotifications();

  // ຂໍ permission desktop notification ຄັ້ງດຽວ
  useEffect(() => {
    requestNotificationPermission();
  }, []);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      // ignore
    } finally {
      clearAuth();
      clearPermissions();
      toast.success("ອອກຈາກລະບົບສຳເລັດ");
      router.push("/login");
    }
  };

  const handleNotificationClick = (n: Notification) => {
    markAsRead(n.id);
    if (n.link) router.push(n.link);
  };

  const folder = user?.employee_id ? "employees" : "customers";
  const initials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase()
    : "U";

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      {/* Mobile sidebar trigger */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Sidebar mobile />
        </SheetContent>
      </Sheet>

      <Button
        variant="ghost"
        size="icon"
        onClick={toggleCollapsed}
        className="hidden md:inline-flex"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Search */}
      <div className="relative hidden flex-1 max-w-md md:block">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="ຄົ້ນຫາ..." className="pl-9 bg-muted/40" />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Search icon (mobile) */}
        <Button variant="ghost" size="icon" className="md:hidden">
          <Search className="h-5 w-5" />
        </Button>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Sun className="h-5 w-5 dark:hidden" />
          <Moon className="hidden h-5 w-5 dark:inline" />
        </Button>

        {/* Customer Orders Badge */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingBag className="h-5 w-5" />
              {pendingCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-yellow-500 px-1 text-[10px] font-bold text-white">
                  {pendingCount > 9 ? "9+" : pendingCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72 p-0">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm">ຄຳສັ່ງຊື້ລໍຖ້າຢືນຢັນ</h3>
                {pendingCount > 0 && (
                  <Badge variant="warning" className="text-xs px-1.5">
                    {pendingCount}
                  </Badge>
                )}
              </div>
            </div>
            <div className="py-2">
              {pendingCount === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <ShoppingBag className="h-8 w-8 opacity-30" />
                  <p className="mt-2 text-sm">ບໍ່ມີຄຳສັ່ງຊື້ລໍຖ້າ</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 gap-1">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
                    <Clock className="h-6 w-6 text-yellow-600" />
                  </div>
                  <p className="mt-1 text-sm font-semibold">{pendingCount} ຄຳສັ່ງ</p>
                  <p className="text-xs text-muted-foreground">ລໍຖ້າຢືນຢັນ</p>
                </div>
              )}
            </div>
            <div className="border-t p-2">
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs"
                onClick={() => router.push("/customer-orders?status=1")}
              >
                ເບິ່ງທັງໝົດ
              </Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[360px] max-h-[500px] overflow-hidden p-0">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">ການແຈ້ງເຕືອນ</h3>
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={() => {
                    markAllAsRead();
                    toast.success("ຕັ້ງເປັນອ່ານທັງໝົດແລ້ວ");
                  }}
                  className="text-xs text-primary hover:underline"
                >
                  ອ່ານທັງໝົດ
                </button>
              )}
            </div>

            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Bell className="h-10 w-10 opacity-30" />
                  <p className="mt-2 text-sm">ບໍ່ມີການແຈ້ງເຕືອນ</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <NotificationItem
                    key={n.id}
                    notification={n}
                    onClick={() => handleNotificationClick(n)}
                    onRemove={() => removeNotification(n.id)}
                  />
                ))
              )}
            </div>

            {notifications.length > 0 && (
              <div className="border-t p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => {
                    router.push("/notifications");
                  }}
                >
                  ເບິ່ງທັງໝົດ
                </Button>
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="ml-1 h-auto gap-2 px-2 py-1">
              <Avatar className="h-9 w-9">
                <AvatarImage src={getImageUrl(user?.image, folder)} />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden text-left lg:block">
                <p className="text-sm font-semibold leading-tight">
                  {user ? `${user.first_name} ${user.last_name}` : "User"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {user?.role?.role_name || "Member"}
                </p>
              </div>
              <ChevronDown className="hidden h-4 w-4 text-muted-foreground lg:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="font-semibold">
                  {user ? `${user.first_name} ${user.last_name}` : ""}
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  {user?.phone_number}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/profile")}>
              <User className="h-4 w-4" />
              ໂປຣໄຟລ໌
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <Settings className="h-4 w-4" />
              ຕັ້ງຄ່າ
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-700">
              <LogOut className="h-4 w-4" />
              ອອກຈາກລະບົບ
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

// ============================================
// Notification Item
// ============================================
function NotificationItem({
  notification,
  onClick,
  onRemove,
}: {
  notification: Notification;
  onClick: () => void;
  onRemove: () => void;
}) {
  const Icon = {
    info: Info,
    success: CheckCircle,
    warning: AlertTriangle,
    error: XCircle,
  }[notification.type];

  const iconColor = {
    info: "text-blue-500 bg-blue-50",
    success: "text-green-500 bg-green-50",
    warning: "text-yellow-500 bg-yellow-50",
    error: "text-red-500 bg-red-50",
  }[notification.type];

  return (
    <div
      className={cn(
        "group flex items-start gap-3 border-b p-3 transition-colors hover:bg-muted/50 cursor-pointer",
        !notification.read && "bg-blue-50/50 dark:bg-blue-900/10"
      )}
      onClick={onClick}
    >
      <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", iconColor)}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium leading-tight">{notification.title}</p>
          {!notification.read && <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />}
        </div>
        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{notification.message}</p>
        <p className="mt-1 text-[10px] text-muted-foreground">
          {formatDistanceToNow(notification.createdAt, { addSuffix: true })}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 opacity-0 group-hover:opacity-100"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
      >
        <Trash2 className="h-3 w-3" />
      </Button>
    </div>
  );
}