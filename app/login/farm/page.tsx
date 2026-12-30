import type { Metadata } from "next";
import { RoleLoginForm } from "@/components/crm/RoleLoginForm";

export const metadata: Metadata = {
  title: "Farm Owner Login",
};

export default function FarmLoginPage() {
  return <RoleLoginForm role="farm_owner" />;
}
