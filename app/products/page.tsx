import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Live Chicken Marketplace",
  description:
    "ChickBazaar trades exclusively in live broiler chicken measured in kilograms (kg), with private CRM-only pricing.",
};

const highlights = [
  {
    name: "Live Broiler Chicken (kg)",
    status: "Active Nationwide",
    description:
      "Every farm post, wholesaler purchase, distributor vehicle claim, and retailer requirement is traded strictly in kilograms (kg).",
  },
  {
    name: "Private CRM-Only Daily Pricing",
    status: "Registered Users Only",
    description:
      "Daily rates follow the official paper rate and are visible exclusively inside authenticated Farm, Distributor, Wholesaler, and Retailer CRM portals.",
  },
  {
    name: "Partner Vehicle Fulfillment",
    status: "Automated Matching",
    description:
      "Distributors and wholesalers with their own vehicles view live farm stock by location, claim loads in one click, and deliver directly to listed retailers.",
  },
];

export default function ProductsPage() {
  return (
    <>
      <PageHero eyebrow="What We Trade" title="100% Focused on Live Chicken in Kilograms">
        ChickBazaar is built around speed, transparency, and simplicity — one commodity, one unit (kg), and one automated marketplace loop.
      </PageHero>
      <Section>
        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map((item) => (
            <div key={item.name} className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {item.status}
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-navy">{item.name}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/register">Create CRM Account</ButtonLink>
          <ButtonLink href="/login" variant="ghost">Login to Your Portal</ButtonLink>
        </div>
      </Section>
    </>
  );
}
