import { Suspense } from "react";
import type { Metadata } from "next";
import { CrmRegisterForm } from "@/components/crm/CrmRegisterForm";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Register as a Farm Owner, Distributor, Wholesaler, or Retailer on ChickBazaar.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading...</div>}>
      <CrmRegisterForm />
    </Suspense>
  );
}
