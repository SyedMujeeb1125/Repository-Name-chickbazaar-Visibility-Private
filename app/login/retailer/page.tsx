import type { Metadata } from "next";
import { RoleLoginForm } from "@/components/crm/RoleLoginForm";

export const metadata: Metadata = {
  title: "Retailer Login",
};

export default function RetailerLoginPage() {
  return <RoleLoginForm role="retailer" />;
}
