import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { CrmShell } from "@/components/crm/CrmShell";
import { FarmDashboardClient } from "@/components/marketplace/FarmDashboardClient";
import { getCrmSession } from "@/lib/crm-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Farm Owner CRM",
  description: "1-click daily live chicken inventory CRM for Farm Owners.",
};

export default async function FarmPage() {
  const session = await getCrmSession();
  if (!session || session.role !== "farm_owner") {
    redirect("/login/farm");
  }

  return (
    <CrmShell
      session={session}
      navItems={[
        { label: "CRM Overview", href: "/farm" },
        { label: "1-Click Daily Stock", href: "/farm" },
        { label: "Marketplace Guide", href: "/how-it-works" },
        { label: "Switch Portal", href: "/login" },
      ]}
    >
      <FarmDashboardClient session={session} />
    </CrmShell>
  );
}
