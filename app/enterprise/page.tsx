import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Enterprise Customers",
  description: "Contract pricing, multi-location procurement, and centralized invoicing for bulk poultry buyers."
};

const capabilities = [
  ["Contract & Negotiated Pricing", "Configure custom rate cards and commercial terms per enterprise agreement."],
  ["Multiple Delivery Locations", "Manage hotels, kitchens, or outlets across cities under one parent account."],
  ["Scheduled Recurring Orders", "Automate regular bulk poultry and egg procurement schedules."],
  ["Centralized Billing & Statements", "Monthly account statements, GST invoices, and credit terms where approved."]
];

export default function EnterprisePage() {
  return (
    <>
      <PageHero eyebrow="Enterprise Procurement" title="Scale Bulk Poultry Sourcing Across Locations">
        Designed for hospitality groups, caterers, hospitals, schools, supermarkets, and institutional buyers seeking dependable poultry supply.
      </PageHero>
      <Section>
        <div className="grid gap-6 sm:grid-cols-2">
          {capabilities.map(([title, text]) => (
            <div key={title} className="rounded-lg border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-extrabold text-navy">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-slate-600">
          Note: Chilled processed cuts and egg bulk supply roll out progressively city-by-city as processing and cold-chain infrastructure become operational.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/contact">Contact Enterprise Sales</ButtonLink>
          <ButtonLink href="/register" variant="ghost">Create Business Account</ButtonLink>
        </div>
      </Section>
    </>
  );
}
