"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, Loader2, Save, RotateCcw, Shield } from "lucide-react";
import { toast } from "sonner";
import { permissionApi, type PermissionAction, type HeaderTitleItem } from "@/api/permission.api";
import { roleApi, employeeApi } from "@/api";
import { PageHeader } from "@/components/common/page-header";
import { PageGuard } from "@/components/Permission/PageGuard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// ============================================================
// Permissions Page — Roles tab + User overrides tab
// ============================================================
export default function PermissionsPage() {
  const [tab, setTab] = useState<"roles" | "users">("roles");

  return (
    <PageGuard page="/users/roles">
    <div className="space-y-4">
      <PageHeader
        title="ຈັດການສິດ"
        description="ກຳນົດ permissions ຕາມ role ແລະ override ສຳລັບ user ສະເພາະ"
      />

      {/* Tab switcher */}
      <div className="flex gap-2 border-b">
        <TabButton active={tab === "roles"} onClick={() => setTab("roles")}>
          <Shield className="h-4 w-4" />
          Role Permissions
        </TabButton>
        <TabButton active={tab === "users"} onClick={() => setTab("users")}>
          <Users className="h-4 w-4" />
          User Overrides
        </TabButton>
      </div>

      {tab === "roles" ? <RolePermissionsTab /> : <UserOverrideTab />}
    </div>
    </PageGuard>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "border-primary text-primary"
          : "border-transparent text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

// ============================================================
// Role Permissions Tab
// Matrix: pages (rows) × actions (cols) with Switch toggles
// ============================================================
function RolePermissionsTab() {
  const qc = useQueryClient();
  const [roleId, setRoleId] = useState<number>(2);

  const { data: roles } = useQuery({
    queryKey: ["roles", "all"],
    queryFn: () => roleApi.getAll().then((r) => r.data.data as any[]),
  });

  const { data: menuTree, isLoading: loadingTree } = useQuery({
    queryKey: ["permissions", "menu-tree"],
    queryFn: () => permissionApi.getMenuTree().then((r) => r.data.data as HeaderTitleItem[]),
  });

  const { data: actions } = useQuery({
    queryKey: ["permissions", "actions"],
    queryFn: () => permissionApi.getActions().then((r) => r.data.data as PermissionAction[]),
  });

  const { data: rolePerms, isLoading: loadingPerms } = useQuery({
    queryKey: ["permissions", "role", roleId],
    queryFn: () =>
      permissionApi.getRolePermissions(roleId).then((r) => {
        const map: Record<string, boolean> = {};
        for (const p of r.data.data as any[]) {
          map[`${p.page_title_id}:${p.action_id}`] = p.is_allowed === 1;
        }
        return map;
      }),
    enabled: !!roleId,
  });

  // Local editable state — initialized from server
  const [localPerms, setLocalPerms] = useState<Record<string, boolean>>({});
  const [isDirty, setIsDirty] = useState(false);

  // When server data loads, reset local state
  const permKey = JSON.stringify(rolePerms);
  const [lastKey, setLastKey] = useState("");
  if (permKey !== lastKey && rolePerms) {
    setLocalPerms({ ...rolePerms });
    setIsDirty(false);
    setLastKey(permKey);
  }

  const toggle = (pageId: number, actionId: number) => {
    if (roleId === 1) return; // Admin is immutable
    const key = `${pageId}:${actionId}`;
    setLocalPerms((prev) => ({ ...prev, [key]: !prev[key] }));
    setIsDirty(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const permissions = Object.entries(localPerms)
        .filter(([, v]) => v)
        .map(([key]) => {
          const [page_title_id, action_id] = key.split(":").map(Number);
          return { page_title_id, action_id, is_allowed: true };
        });
      return permissionApi.saveRolePermissions(roleId, permissions);
    },
    onSuccess: () => {
      toast.success("ບັນທຶກ permissions ສຳເລັດ");
      setIsDirty(false);
      qc.invalidateQueries({ queryKey: ["permissions", "role", roleId] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const isLoading = loadingTree || loadingPerms;

  // Flatten all pages for matrix rows
  const allPages =
    menuTree?.flatMap((h) =>
      h.subHeaders.flatMap((s) =>
        s.pageTitles.map((p) => ({
          ...p,
          sub_header_name: s.sub_header_name,
          header_title_name: h.header_title_name,
        }))
      )
    ) ?? [];

  return (
    <div className="space-y-4">
      {/* Role selector */}
      <div className="flex items-center gap-4">
        <Select
          value={String(roleId)}
          onValueChange={(v) => { setRoleId(Number(v)); setIsDirty(false); }}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="ເລືອກ Role" />
          </SelectTrigger>
          <SelectContent>
            {roles?.map((r) => (
              <SelectItem key={r.role_id} value={String(r.role_id)}>
                {r.role_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {roleId === 1 && (
          <Badge variant="secondary">Admin — ມີສິດທຸກອັນ (ບໍ່ສາມາດແກ້ໄຂໄດ້)</Badge>
        )}

        {isDirty && roleId !== 1 && (
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            ບັນທຶກ
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <Card className="overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="p-3 text-left font-medium">ໜ້າ</th>
                {actions?.map((a) => (
                  <th key={a.action_id} className="p-3 text-center font-medium">
                    {a.action_name}
                  </th>
                ))}
                <th className="p-3 text-center font-medium">ທຸກ</th>
              </tr>
            </thead>
            <tbody>
              {allPages.map((page, idx) => {
                const rowAllOn = actions?.every((a) => localPerms[`${page.page_title_id}:${a.action_id}`]);
                return (
                  <tr key={page.page_title_id} className={idx % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                    <td className="p-3">
                      <div className="font-medium">{page.page_title_name}</div>
                      <div className="text-xs text-muted-foreground">
                        {page.header_title_name} › {page.sub_header_name}
                      </div>
                    </td>
                    {actions?.map((a) => {
                      const key = `${page.page_title_id}:${a.action_id}`;
                      const checked = roleId === 1 ? true : (localPerms[key] ?? false);
                      return (
                        <td key={a.action_id} className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={roleId === 1}
                            onChange={() => toggle(page.page_title_id, a.action_id)}
                            className="h-4 w-4 cursor-pointer accent-primary disabled:cursor-not-allowed"
                          />
                        </td>
                      );
                    })}
                    {/* Toggle all for this row */}
                    <td className="p-3 text-center">
                      <input
                        type="checkbox"
                        checked={roleId === 1 ? true : !!rowAllOn}
                        disabled={roleId === 1}
                        onChange={() => {
                          if (roleId === 1) return;
                          const newVal = !rowAllOn;
                          const updates: Record<string, boolean> = {};
                          actions?.forEach((a) => {
                            updates[`${page.page_title_id}:${a.action_id}`] = newVal;
                          });
                          setLocalPerms((prev) => ({ ...prev, ...updates }));
                          setIsDirty(true);
                        }}
                        className="h-4 w-4 cursor-pointer accent-primary disabled:cursor-not-allowed"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

// ============================================================
// User Override Tab
// Select employee → see their base role perms + override diffs
// ============================================================
function UserOverrideTab() {
  const qc = useQueryClient();
  const [userId, setUserId] = useState<number | null>(null);
  const [userType] = useState<"employee">("employee");

  const { data: employees } = useQuery({
    queryKey: ["employees", "all-simple"],
    queryFn: () =>
      employeeApi.getAll({ limit: 200 }).then((r) =>
        (r.data.data?.data ?? r.data.data ?? []) as any[]
      ),
  });

  const selectedEmployee = employees?.find((e) => e.employee_id === userId);
  const roleId = selectedEmployee?.role_id;

  const { data: actions } = useQuery({
    queryKey: ["permissions", "actions"],
    queryFn: () => permissionApi.getActions().then((r) => r.data.data as PermissionAction[]),
  });

  const { data: menuTree } = useQuery({
    queryKey: ["permissions", "menu-tree"],
    queryFn: () => permissionApi.getMenuTree().then((r) => r.data.data as HeaderTitleItem[]),
  });

  const { data: rolePerms } = useQuery({
    queryKey: ["permissions", "role", roleId],
    queryFn: () =>
      permissionApi.getRolePermissions(roleId!).then((r) => {
        const map: Record<string, boolean> = {};
        for (const p of r.data.data as any[]) {
          map[`${p.page_title_id}:${p.action_id}`] = p.is_allowed === 1;
        }
        return map;
      }),
    enabled: !!roleId,
  });

  const { data: overrides, isLoading: loadingOverrides } = useQuery({
    queryKey: ["permissions", "user-overrides", userId, userType],
    queryFn: () =>
      permissionApi.getUserOverrides(userId!, userType).then((r) => {
        const map: Record<string, boolean> = {};
        for (const o of r.data.data as any[]) {
          map[`${o.page_title_id}:${o.action_id}`] = o.is_allowed === 1;
        }
        return map;
      }),
    enabled: !!userId,
  });

  const [localOverrides, setLocalOverrides] = useState<Record<string, boolean | null>>({});
  const [isDirty, setIsDirty] = useState(false);

  const overrideKey = JSON.stringify(overrides);
  const [lastOverrideKey, setLastOverrideKey] = useState("");
  if (overrideKey !== lastOverrideKey && overrides !== undefined) {
    setLocalOverrides({});
    setIsDirty(false);
    setLastOverrideKey(overrideKey);
  }

  const toggleOverride = (pageId: number, actionId: number) => {
    const key = `${pageId}:${actionId}`;
    const base = rolePerms?.[key] ?? false;
    const current = localOverrides[key] !== undefined ? localOverrides[key] : overrides?.[key];
    const next = current === undefined ? !base : !current;
    setLocalOverrides((prev) => ({ ...prev, [key]: next }));
    setIsDirty(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const permissions = Object.entries(localOverrides)
        .filter(([, v]) => v !== null)
        .map(([key, v]) => {
          const [page_title_id, action_id] = key.split(":").map(Number);
          return { page_title_id, action_id, is_allowed: !!v };
        });
      return permissionApi.saveUserOverrides(userId!, userType, permissions);
    },
    onSuccess: () => {
      toast.success("ບັນທຶກ overrides ສຳເລັດ");
      setIsDirty(false);
      setLocalOverrides({});
      qc.invalidateQueries({ queryKey: ["permissions", "user-overrides", userId, userType] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const resetMutation = useMutation({
    mutationFn: () => permissionApi.resetUserOverrides(userId!, userType),
    onSuccess: () => {
      toast.success("Reset overrides ສຳເລັດ");
      setLocalOverrides({});
      setIsDirty(false);
      qc.invalidateQueries({ queryKey: ["permissions", "user-overrides", userId, userType] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || "ເກີດຂໍ້ຜິດພາດ"),
  });

  const allPages =
    menuTree?.flatMap((h) =>
      h.subHeaders.flatMap((s) =>
        s.pageTitles.map((p) => ({
          ...p,
          sub_header_name: s.sub_header_name,
          header_title_name: h.header_title_name,
        }))
      )
    ) ?? [];

  const getEffective = (pageId: number, actionId: number) => {
    const key = `${pageId}:${actionId}`;
    if (localOverrides[key] !== undefined) return localOverrides[key];
    if (overrides?.[key] !== undefined) return overrides[key];
    return rolePerms?.[key] ?? false;
  };

  const isOverridden = (pageId: number, actionId: number) => {
    const key = `${pageId}:${actionId}`;
    if (localOverrides[key] !== undefined) return true;
    return overrides?.[key] !== undefined;
  };

  return (
    <div className="space-y-4">
      {/* Employee selector */}
      <div className="flex flex-wrap items-center gap-4">
        <Select
          value={userId ? String(userId) : ""}
          onValueChange={(v) => { setUserId(Number(v)); setLocalOverrides({}); setIsDirty(false); }}
        >
          <SelectTrigger className="w-64">
            <SelectValue placeholder="ເລືອກພະນັກງານ" />
          </SelectTrigger>
          <SelectContent>
            {employees?.map((e) => (
              <SelectItem key={e.employee_id} value={String(e.employee_id)}>
                {e.first_name} {e.last_name} — {e.role?.role_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {userId && (
          <>
            {isDirty && (
              <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
                {saveMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                ບັນທຶກ
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => resetMutation.mutate()}
              disabled={resetMutation.isPending}
            >
              {resetMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <RotateCcw className="mr-2 h-4 w-4" />
              )}
              Reset ຕາມ Role
            </Button>
          </>
        )}
      </div>

      {!userId ? (
        <Card className="flex h-40 items-center justify-center text-muted-foreground">
          ເລືອກພະນັກງານເພື່ອຕັ້ງຄ່າ overrides
        </Card>
      ) : loadingOverrides ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            ຕາລາງນີ້ສະແດງ effective permissions ຂອງ user.{" "}
            <span className="font-medium text-amber-600">ສີເຫຼືອງ</span> = override ຈາກ role default.
          </p>
          <Card className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-left font-medium">ໜ້າ</th>
                  {actions?.map((a) => (
                    <th key={a.action_id} className="p-3 text-center font-medium">
                      {a.action_name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allPages.map((page, idx) => (
                  <tr key={page.page_title_id} className={idx % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                    <td className="p-3">
                      <div className="font-medium">{page.page_title_name}</div>
                      <div className="text-xs text-muted-foreground">
                        {page.header_title_name} › {page.sub_header_name}
                      </div>
                    </td>
                    {actions?.map((a) => {
                      const effective = getEffective(page.page_title_id, a.action_id);
                      const overridden = isOverridden(page.page_title_id, a.action_id);
                      return (
                        <td
                          key={a.action_id}
                          className={`p-3 text-center ${overridden ? "bg-amber-50" : ""}`}
                        >
                          <input
                            type="checkbox"
                            checked={!!effective}
                            onChange={() => toggleOverride(page.page_title_id, a.action_id)}
                            className="h-4 w-4 cursor-pointer accent-primary"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
}
