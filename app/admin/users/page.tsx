export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import {
  AdminDirectoryClient,
  type DirectoryRow,
} from "@/components/admin/AdminDirectoryClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export default async function AdminUsersPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const [{ data: crmData }, { data: staffData }] = await Promise.all([
    supabase
      .from("crm_accounts")
      .select("id, role, business_name, owner_name, email, mobile, city, location, vehicle_number, status")
      .order("created_at", { ascending: false }),
    supabase
      .from("users")
      .select("id, name, email, mobile, role, active")
      .order("created_at", { ascending: false }),
  ]);

  const crmRows: DirectoryRow[] = (crmData ?? []).map((acc: any) => ({
    id: `crm_${acc.id}`,
    collection: "crmAccounts",
    primaryName: acc.business_name || acc.owner_name,
    secondaryName: acc.owner_name || "",
    mobile: acc.mobile || "",
    email: acc.email || "",
    location: [acc.location, acc.city].filter(Boolean).join(", "),
    meta: `${String(acc.role).replace("_", " ").toUpperCase()}${acc.vehicle_number ? ` · ${acc.vehicle_number}` : ""}`,
    status: String(acc.status || "active").toLowerCase(),
  }));

  const staffRows: DirectoryRow[] = (staffData ?? []).map((u: any) => ({
    id: `usr_${u.id}`,
    collection: "users",
    primaryName: u.name || "Team Member",
    secondaryName: "Internal Team",
    mobile: u.mobile || "",
    email: u.email || "",
    location: "ChickBazaar",
    meta: String(u.role || "staff").toUpperCase(),
    status: u.active === false ? "suspended" : "active",
  }));

  return (
    <AdminDirectoryClient
      eyebrow="Access & Directory"
      title="Users & CRM Accounts"
      subtitle="Unified searchable directory of all registered CRM accounts and internal staff."
      rows={[...crmRows, ...staffRows]}
      metaColumnLabel="Role / Vehicle"
      statusOptions={[
        { key: "all", label: "All Users" },
        { key: "active", label: "Active" },
        { key: "pending", label: "Pending" },
        { key: "suspended", label: "Suspended" },
      ]}
    />
  );
}
