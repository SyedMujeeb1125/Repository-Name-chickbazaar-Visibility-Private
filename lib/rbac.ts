export type StaffRole =
  | "super_admin"
  | "business_admin"
  | "city_manager"
  | "operations_manager"
  | "finance_manager"
  | "farm_manager"
  | "processing_manager"
  | "warehouse_manager"
  | "fleet_manager"
  | "customer_support"
  | "sales_team"
  | "driver";

export type Permission =
  | "admin:all"
  | "users:manage"
  | "retailers:manage"
  | "farms:manage"
  | "products:manage"
  | "pricing:manage"
  | "orders:read"
  | "orders:manage"
  | "orders:allocate"
  | "inventory:manage"
  | "processing:manage"
  | "cold_storage:manage"
  | "fleet:manage"
  | "drivers:manage"
  | "workforce:manage"
  | "enterprise:manage"
  | "payments:manage"
  | "invoices:manage"
  | "support:manage"
  | "reports:read"
  | "cities:manage"
  | "audit:read"
  | "delivery:execute";

export const ROLE_PERMISSIONS: Record<StaffRole, Permission[]> = {
  super_admin: ["admin:all"],
  business_admin: [
    "users:manage",
    "retailers:manage",
    "farms:manage",
    "products:manage",
    "pricing:manage",
    "orders:read",
    "orders:manage",
    "orders:allocate",
    "inventory:manage",
    "processing:manage",
    "cold_storage:manage",
    "fleet:manage",
    "drivers:manage",
    "workforce:manage",
    "enterprise:manage",
    "payments:manage",
    "invoices:manage",
    "support:manage",
    "reports:read",
    "cities:manage",
    "audit:read",
  ],
  city_manager: [
    "retailers:manage",
    "orders:read",
    "orders:manage",
    "orders:allocate",
    "inventory:manage",
    "fleet:manage",
    "drivers:manage",
    "workforce:manage",
    "reports:read",
  ],
  operations_manager: [
    "orders:read",
    "orders:manage",
    "orders:allocate",
    "farms:manage",
    "inventory:manage",
    "fleet:manage",
    "drivers:manage",
    "reports:read",
  ],
  finance_manager: [
    "orders:read",
    "payments:manage",
    "invoices:manage",
    "pricing:manage",
    "enterprise:manage",
    "reports:read",
    "audit:read",
  ],
  farm_manager: ["farms:manage", "inventory:manage", "orders:read"],
  processing_manager: ["processing:manage", "cold_storage:manage", "inventory:manage"],
  warehouse_manager: ["cold_storage:manage", "inventory:manage", "orders:read"],
  fleet_manager: ["fleet:manage", "drivers:manage", "workforce:manage", "orders:read"],
  customer_support: ["orders:read", "support:manage", "retailers:manage"],
  sales_team: ["retailers:manage", "enterprise:manage", "orders:read", "reports:read"],
  driver: ["delivery:execute"],
};

export function hasPermission(role: StaffRole, permission: Permission): boolean {
  const perms = ROLE_PERMISSIONS[role];
  if (!perms) return false;
  return perms.includes("admin:all") || perms.includes(permission);
}
