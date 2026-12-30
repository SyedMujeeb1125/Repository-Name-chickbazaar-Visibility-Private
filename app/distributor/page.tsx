import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { CrmShell } from "@/components/crm/CrmShell";
import { DistributorDashboardClient } from "@/components/marketplace/DistributorDashboardClient";
import { getCrmSession } from "@/lib/crm-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Distributor CRM",
  description: "Claim farm loads and fulfill listed retailer requirements.",
};

export default async function DistributorPage() {
  const session = await getCrmSession();
  if (!session || session.role !== "distributor") {
    redirect("/login/distributor");
  }

  return (
    <CrmShell
      session={session}
      navItems={[
        { label: "CRM Overview", href: "/distributor" },
        { label: "Available Farm Stock", href: "/distributor" },
        { label: "Retailer Requirements", href: "/distributor" },
        { label: "Switch Portal", href: "/login" },
      ]}
    >
      <DistributorDashboardClient session={session} />
    </CrmShell>
  );
}
