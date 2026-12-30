import type { Metadata } from "next";
import { RoleLoginForm } from "@/components/crm/RoleLoginForm";

export const metadata: Metadata = {
  title: "Wholesaler Login",
};

export default function WholesalerLoginPage() {
  return <RoleLoginForm role="wholesaler" />;
}
