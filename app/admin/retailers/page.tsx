export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import {
  AdminDirectoryClient,
  type DirectoryRow,
} from "@/components/admin/AdminDirectoryClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export default async function AdminRetailersPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const { data } = await supabase
    .from("retailers")
    .select("*")
    .order("created_at", { ascending: false });

  const rows: DirectoryRow[] = (data ?? []).map((r: any) => ({
    id: r.id,
    collection: "retailers",
    primaryName: r.shop_name || "Unnamed Shop",
    secondaryName: r.owner_name || "",
    mobile: r.mobile || "",
    email: r.email || "",
    location: r.address || r.zone || "",
    meta: r.gst || "No GST",
    status: String(r.status || "new").toLowerCase(),
  }));

  return (
    <AdminDirectoryClient
      eyebrow="Ecosystem Network"
      title="Retailers"
      subtitle="Search, filter, and approve live chicken retailers — no credit clutter."
      rows={rows}
      actionable
      metaColumnLabel="GSTIN"
      statusOptions={[
        { key: "all", label: "All Retailers" },
        { key: "new", label: "Pending" },
        { key: "approved", label: "Approved" },
        { key: "blocked", label: "Blocked" },
      ]}
    />
  );
}
