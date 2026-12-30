export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import {
  AdminDirectoryClient,
  type DirectoryRow,
} from "@/components/admin/AdminDirectoryClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export default async function AdminFarmsPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const { data } = await supabase
    .from("farm_partners")
    .select("*")
    .order("created_at", { ascending: false });

  const rows: DirectoryRow[] = (data ?? []).map((f: any) => ({
    id: f.id,
    collection: "farmPartners",
    primaryName: f.farm_name || f.location || "Unnamed Farm",
    secondaryName: f.contact_person || "",
    mobile: f.mobile || "",
    email: f.email || "",
    location: f.location || "",
    meta: f.daily_capacity
      ? `${Number(f.daily_capacity).toLocaleString("en-IN")} birds/day`
      : "—",
    status: String(f.status || "new").toLowerCase(),
  }));

  return (
    <AdminDirectoryClient
      eyebrow="Ecosystem Network"
      title="Farm Partners"
      subtitle="Search, filter, approve, or manage live chicken farm suppliers."
      rows={rows}
      actionable
      metaColumnLabel="Capacity"
      statusOptions={[
        { key: "all", label: "All Farms" },
        { key: "new", label: "Pending" },
        { key: "approved", label: "Approved" },
        { key: "blocked", label: "Blocked" },
      ]}
    />
  );
}
