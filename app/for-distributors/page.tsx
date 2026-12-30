import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "For Distributors & Wholesalers",
  description: "View live farm inventory by location, claim stock for your vehicles, and deliver to listed retailers."
};

const benefits = [
  ["Live Farm Inventory by Location", "See exact available kg posted by farm owners — e.g. 5,000 kg ready at a nearby farm — before you dispatch your vehicle."],
  ["1-Click Requirement Update", "Post your own daily purchasing requirement alongside retailer orders inside one portal."],
  ["Listed Retailer Demand", "View every open retailer requirement so you can plan efficient multi-shop delivery routes after farm pickup."],
  ["Simple Claim & Delivery Workflow", "Claim farm stock with your vehicle number, mark retailer loads picked up, and confirm delivery in one click."]
];

export default function ForDistributorsPage() {
  return (
    <>
      <PageHero eyebrow="For Distributors & Wholesalers" title="Source From Farms & Deliver to Retailers in One Portal">
        Put your vehicles to work with full visibility into both farm-gate live chicken inventory and local retailer demand.
      </PageHero>
      <Section>
        <div className="grid gap-6 sm:grid-cols-2">
          {benefits.map(([title, text]) => (
            <div key={title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-extrabold text-navy">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/distributor">Open Distributor Dashboard</ButtonLink>
          <ButtonLink href="/register" variant="ghost">Register As Wholesaler</ButtonLink>
        </div>
      </Section>
    </>
  );
}
