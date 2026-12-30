import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { CrmShell } from "@/components/crm/CrmShell";
import { RetailerRequirementClient } from "@/components/marketplace/RetailerRequirementClient";
import { getCrmSession } from "@/lib/crm-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Retailer CRM",
  description: "1-click daily live chicken requirement CRM for retailers.",
};

export default async function RetailerPage() {
  const session = await getCrmSession();
  if (!session || session.role !== "retailer") {
    redirect("/login/retailer");
  }

  return (
    <CrmShell
      session={session}
      navItems={[
        { label: "CRM Overview", href: "/retailer" },
        { label: "1-Click Requirement", href: "/retailer" },
        { label: "Marketplace Guide", href: "/how-it-works" },
        { label: "Switch Portal", href: "/login" },
      ]}
    >
      <RetailerRequirementClient session={session} />
    </CrmShell>
  );
}
