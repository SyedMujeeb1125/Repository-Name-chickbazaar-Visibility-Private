"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { WhatsAppButton } from "@/components/whatsapp-button";

const CRM_PREFIXES = ["/farm", "/distributor", "/wholesaler", "/retailer", "/admin"];

function isWorkspaceRoute(pathname: string): boolean {
  // Keep marketing chrome on /farm-partner and /admin/login? No, hide on all CRM workspaces
  if (pathname === "/farm-partner") return false;
  return CRM_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "";
  const inWorkspace = isWorkspaceRoute(pathname);

  if (inWorkspace) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
