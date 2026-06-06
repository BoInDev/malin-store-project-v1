/**
 * Permission Debug Helper
 * Add this to any page to debug permission issues
 *
 * Usage:
 * 1. Import in component: import { debugPermissions } from '@/utils/debugPermissions'
 * 2. Call in useEffect: debugPermissions()
 * 3. Check browser console for output
 */

export const debugPermissions = () => {
  console.group("🔐 Permission Debug Info");

  try {
    // Get user from localStorage
    const userStr = localStorage.getItem("user");
    const user = userStr ? JSON.parse(userStr) : null;

    // Get permissions from localStorage
    const permissionsStr = localStorage.getItem("permissions");
    const permissions = permissionsStr ? JSON.parse(permissionsStr) : null;

    // Get auth token
    const token = localStorage.getItem("accessToken");

    console.log("👤 User Info:", {
      user_id: user?.employee_id,
      name: `${user?.first_name} ${user?.last_name}`,
      email: user?.email,
      role_id: user?.role_id,
      role_name: user?.role?.role_name,
      status: user?.status
    });

    console.log("🔑 Auth Token:", token ? "✅ Present" : "❌ Missing");

    console.log("🎭 Is Admin?", user?.role_id === 1 ? "✅ Yes" : "❌ No");

    if (permissions) {
      console.log("📋 Permissions Summary:");

      // Key pages to check
      const keyPages = [
        "/sales/pos",
        "/purchases",
        "/settings",
        "/products",
        "/employees",
        "/reports"
      ];

      keyPages.forEach(page => {
        const pagePerms = permissions[page];
        if (pagePerms) {
          console.log(`  📄 ${page}:`, {
            view: pagePerms.view ? "✅" : "❌",
            create: pagePerms.create ? "✅" : "❌",
            edit: pagePerms.edit ? "✅" : "❌",
            delete: pagePerms.delete ? "✅" : "❌",
            print: pagePerms.print ? "✅" : "❌",
            approve: pagePerms.approve ? "✅" : "❌"
          });
        } else {
          console.log(`  📄 ${page}: ❌ No permissions`);
        }
      });
    } else {
      console.warn("⚠️  No permissions found in localStorage");
    }

    // Test specific permission checks
    console.log("\n🧪 Permission Test Cases:");

    const testCases = [
      { page: "/sales/pos", action: "view", expected: "Sales+Admin" },
      { page: "/sales/pos", action: "create", expected: "Sales+Admin" },
      { page: "/sales/pos", action: "delete", expected: "Admin only" },
      { page: "/purchases", action: "view", expected: "Admin+Stock" },
      { page: "/purchases", action: "create", expected: "Admin+Stock" },
      { page: "/settings", action: "view", expected: "Admin only" },
      { page: "/settings", action: "edit", expected: "Admin only" }
    ];

    testCases.forEach(test => {
      const hasPermission = user?.role_id === 1 || permissions?.[test.page]?.[test.action];
      console.log(`  ${test.page}:${test.action} - ${hasPermission ? "✅" : "❌"} (${test.expected})`);
    });

  } catch (error) {
    console.error("❌ Permission debug error:", error);
  }

  console.groupEnd();
};

/**
 * Quick permission checker for specific page/action
 */
export const checkPermission = (page, action) => {
  try {
    const userStr = localStorage.getItem("user");
    const user = userStr ? JSON.parse(userStr) : null;

    const permissionsStr = localStorage.getItem("permissions");
    const permissions = permissionsStr ? JSON.parse(permissionsStr) : null;

    // Admin has all permissions
    if (user?.role_id === 1) {
      return true;
    }

    // Check specific permission
    return permissions?.[page]?.[action] === true;
  } catch (error) {
    console.error("Permission check error:", error);
    return false;
  }
};

/**
 * Test permission scenarios in console
 *
 * Usage in browser console:
 * window.testPermissions()
 */
window.testPermissions = () => {
  console.log("🧪 Testing Permission Scenarios:");

  const scenarios = [
    // Admin scenarios
    { role: "Admin", page: "/sales/pos", action: "delete", shouldHave: true },
    { role: "Admin", page: "/purchases", action: "create", shouldHave: true },
    { role: "Admin", page: "/settings", action: "edit", shouldHave: true },

    // Sales scenarios
    { role: "Sales", page: "/sales/pos", action: "view", shouldHave: true },
    { role: "Sales", page: "/sales/pos", action: "create", shouldHave: true },
    { role: "Sales", page: "/sales/pos", action: "delete", shouldHave: false },
    { role: "Sales", page: "/purchases", action: "view", shouldHave: false },
    { role: "Sales", page: "/settings", action: "view", shouldHave: false }
  ];

  scenarios.forEach(scenario => {
    const hasPermission = checkPermission(scenario.page, scenario.action);
    const result = hasPermission === scenario.shouldHave ? "✅" : "❌";
    console.log(`${result} ${scenario.role}: ${scenario.page}:${scenario.action} = ${hasPermission} (expected: ${scenario.shouldHave})`);
  });
};

// Auto-attach to window for easy console access
if (typeof window !== 'undefined') {
  window.debugPermissions = debugPermissions;
  window.checkPermission = checkPermission;
}