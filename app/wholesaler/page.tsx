import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { CrmShell } from "@/components/crm/CrmShell";
import { DistributorDashboardClient } from "@/components/marketplace/DistributorDashboardClient";
import { getCrmSession } from "@/lib/crm-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wholesaler CRM",
  description: "Update bulk requirements, source from farms, and deliver to retailers.",
};

export default async function WholesalerPage() {
  const session = await getCrmSession();
  if (!session || session.role !== "wholesaler") {
    redirect("/login/wholesaler");
  }

  return (
    <CrmShell
      session={session}
      navItems={[
        { label: "CRM Overview", href: "/wholesaler" },
        { label: "1-Click Requirement", href: "/wholesaler" },
        { label: "Farm Stock & Loads", href: "/wholesaler" },
        { label: "Switch Portal", href: "/login" },
      ]}
    >
      <DistributorDashboardClient session={session} />
    </CrmShell>
  );
}
