"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Trash2,
  CheckCheck,
  AlertTriangle,
  Info,
  CheckCircle,
  XCircle,
  Filter,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useNotifications, type Notification } from "@/hooks/use-notifications";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const FILTERS = [
  { label: "ທັງໝົດ", value: "all" },
  { label: "ຍັງບໍ່ໄດ້ອ່ານ", value: "unread" },
  { label: "ເຕືອນ", value: "warning" },
  { label: "ຂໍ້ມູນ", value: "info" },
  { label: "ສຳເລັດ", value: "success" },
  { label: "ຜິດພາດ", value: "error" },
];

export default function NotificationsPage() {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
  } = useNotifications();

  const [filter, setFilter] = useState("all");

  const filtered = notifications.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "all") return true;
    return n.type === filter;
  });

  const handleClick = (n: Notification) => {
    markAsRead(n.id);
    if (n.link) router.push(n.link);
  };

  const getIcon = (type: Notification["type"]) => {
    const map = {
      info: { icon: Info, className: "bg-blue-100 text-blue-600 dark:bg-blue-900/30" },
      success: { icon: CheckCircle, className: "bg-green-100 text-green-600 dark:bg-green-900/30" },
      warning: { icon: AlertTriangle, className: "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30" },
      error: { icon: XCircle, className: "bg-red-100 text-red-600 dark:bg-red-900/30" },
    };
    return map[type] || map.info;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="ການແຈ້ງເຕືອນ"
        description="ລາຍການການແຈ້ງເຕືອນທັງໝົດຂອງທ່ານ"
      >
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                markAllAsRead();
                toast.success("ອ່ານທັງໝົດແລ້ວ");
              }}
            >
              <CheckCheck className="h-4 w-4" />
              ອ່ານທັງໝົດ
            </Button>
          )}
          {notifications.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700"
              onClick={() => {
                clearAll();
                toast.success("ລ້າງການແຈ້ງເຕືອນທັງໝົດ");
              }}
            >
              <Trash2 className="h-4 w-4" />
              ລ້າງທັງໝົດ
            </Button>
          )}
        </div>
      </PageHeader>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        {FILTERS.map((f) => {
          const count =
            f.value === "all"
              ? notifications.length
              : f.value === "unread"
              ? unreadCount
              : notifications.filter((n) => n.type === f.value).length;

          return (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-all",
                filter === f.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:border-primary/50"
              )}
            >
              {f.label}
              {count > 0 && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-xs",
                    filter === f.value
                      ? "bg-white/20 text-white"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-20">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <Bell className="h-10 w-10 text-muted-foreground opacity-50" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">ບໍ່ມີການແຈ້ງເຕືອນ</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {filter !== "all" ? "ທົດລອງປ່ຽນ filter ອື່ນ" : "ການແຈ້ງເຕືອນໃໝ່ຈະສະແດງທີ່ນີ້"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((n) => {
            const { icon: Icon, className: iconClass } = getIcon(n.type);
            return (
              <Card
                key={n.id}
                className={cn(
                  "transition-all hover:shadow-md",
                  !n.read && "border-l-4 border-l-primary"
                )}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                        iconClass
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => handleClick(n)}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{n.title}</h3>
                        {!n.read && (
                          <Badge variant="info" className="text-xs">
                            ໃໝ່
                          </Badge>
                        )}
                        <Badge
                          variant={
                            n.type === "success"
                              ? "success"
                              : n.type === "warning"
                              ? "warning"
                              : n.type === "error"
                              ? "destructive"
                              : "secondary"
                          }
                          className="text-xs"
                        >
                          {n.type === "info"
                            ? "ຂໍ້ມູນ"
                            : n.type === "success"
                            ? "ສຳເລັດ"
                            : n.type === "warning"
                            ? "ເຕືອນ"
                            : "ຜິດພາດ"}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {formatDistanceToNow(n.createdAt, { addSuffix: true })}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {!n.read && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          title="ໝາຍວ່າໄດ້ອ່ານ"
                          onClick={() => markAsRead(n.id)}
                        >
                          <CheckCheck className="h-4 w-4 text-primary" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-700"
                        title="ລຶບ"
                        onClick={() => {
                          removeNotification(n.id);
                          toast.success("ລຶບແລ້ວ");
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Summary footer */}
      {filtered.length > 0 && (
        <p className="text-center text-sm text-muted-foreground">
          ສະແດງ {filtered.length} ລາຍການ
          {unreadCount > 0 && ` · ຍັງບໍ່ໄດ້ອ່ານ ${unreadCount} ລາຍການ`}
        </p>
      )}
    </div>
  );
}