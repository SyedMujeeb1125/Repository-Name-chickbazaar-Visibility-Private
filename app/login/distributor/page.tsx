import type { Metadata } from "next";
import { RoleLoginForm } from "@/components/crm/RoleLoginForm";

export const metadata: Metadata = {
  title: "Distributor Login",
};

export default function DistributorLoginPage() {
  return <RoleLoginForm role="distributor" />;
}
