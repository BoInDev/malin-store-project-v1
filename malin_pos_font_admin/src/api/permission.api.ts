import axios from "./axios";

export const permissionApi = {
  // Reference data
  getMenuTree: () => axios.get("/permissions/menu-tree"),
  getActions: () => axios.get("/permissions/actions"),

  // My own permissions (any authenticated user)
  getMyPermissions: () => axios.get("/permissions/me"),

  // Role-level (Admin only)
  getRolePermissions: (roleId: number) => axios.get(`/permissions/roles/${roleId}`),
  saveRolePermissions: (roleId: number, permissions: PermissionEntry[]) =>
    axios.put(`/permissions/roles/${roleId}`, { permissions }),

  // User overrides (Admin only)
  getUserOverrides: (userId: number, userType: "employee" | "customer" = "employee") =>
    axios.get(`/permissions/users/${userId}/overrides`, { params: { user_type: userType } }),
  saveUserOverrides: (
    userId: number,
    userType: "employee" | "customer",
    permissions: PermissionEntry[]
  ) => axios.put(`/permissions/users/${userId}/overrides`, { user_type: userType, permissions }),
  resetUserOverrides: (userId: number, userType: "employee" | "customer" = "employee") =>
    axios.delete(`/permissions/users/${userId}/overrides`, { params: { user_type: userType } }),
};

export interface PermissionEntry {
  page_title_id: number;
  action_id: number;
  is_allowed: boolean;
}

export interface PermissionAction {
  action_id: number;
  action_key: string;
  action_name: string;
  action_icon: string;
  sort_order: number;
}

export interface PageTitleItem {
  page_title_id: number;
  page_title_name: string;
  page_title_file_name: string;
  sub_header_id: number;
}

export interface SubHeaderItem {
  sub_header_id: number;
  sub_header_name: string;
  header_title_id: number;
  icon_code: string;
  pageTitles: PageTitleItem[];
}

export interface HeaderTitleItem {
  header_title_id: number;
  header_title_name: string;
  subHeaders: SubHeaderItem[];
}
