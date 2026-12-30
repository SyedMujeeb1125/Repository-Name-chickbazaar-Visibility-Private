import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "How ChickBazaar connects farm owners, distributors and wholesalers with vehicles, and retailers using 1-click daily updates."
};

const steps = [
  {
    step: "01",
    title: "Farm Owner Updates Daily Inventory (1 Click)",
    text: "Farm owners publish how many kilograms of live chicken are ready — e.g. 5,000 kg at their farm location — in one click."
  },
  {
    step: "02",
    title: "Retailers & Wholesalers Update Daily Requirement (1 Click)",
    text: "Chicken shops, retailers, and wholesalers enter how much weight they need for the day or next day in seconds."
  },
  {
    step: "03",
    title: "Availability Shown by Location",
    text: "ChickBazaar displays live farm supply by location alongside open retailer requirements inside the Distributor & Wholesaler Portal."
  },
  {
    step: "04",
    title: "Distributors Purchase With Their Vehicles",
    text: "Wholesalers and distributors with vehicles claim the weight they need directly from available farm posts and head to the farm for pickup."
  },
  {
    step: "05",
    title: "Direct Delivery to Listed Retailers",
    text: "After loading from the farm, distributors deliver the required weight to each listed retailer and update delivery status inside the same portal."
  },
  {
    step: "06",
    title: "Admin Manages the Whole Ecosystem",
    text: "ChickBazaar Admin monitors supply vs. demand, active farm posts, vehicle claims, and deliveries from a single control tower."
  }
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero eyebrow="How ChickBazaar Works" title="One Ecosystem. One-Click Daily Operations.">
        No complex spreadsheets, no endless phone calls — just real-time farm supply, retailer demand, and vehicle-backed distributor fulfillment.
      </PageHero>
      <Section>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {steps.map((item) => (
            <div key={item.step} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-bold text-orange">Step {item.step}</p>
              <h2 className="mt-3 text-xl font-extrabold text-navy">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/farm">Farm Dashboard</ButtonLink>
          <ButtonLink href="/distributor" variant="ghost">Distributor Portal</ButtonLink>
          <ButtonLink href="/retailer" variant="ghost">Retailer Portal</ButtonLink>
        </div>
      </Section>
    </>
  );
}
