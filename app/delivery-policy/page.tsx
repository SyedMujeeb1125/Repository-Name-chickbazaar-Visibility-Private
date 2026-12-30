import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Delivery Policy",
  description:
    "How partner distributors and wholesalers pick up live chicken from farms and deliver to retailers on ChickBazaar.",
};

export default function DeliveryPolicyPage() {
  return (
    <>
      <PageHero eyebrow="Policy" title="Delivery Policy">
        How ChickBazaar coordinates automated live chicken pickups and retailer deliveries strictly in kilograms (kg).
      </PageHero>
      <Section>
        <div className="mx-auto max-w-3xl space-y-6 text-sm leading-7 text-slate-700">
          <div>
            <h2 className="text-lg font-extrabold text-navy">1. Partner-Vehicle Fulfillment</h2>
            <p className="mt-2">
              ChickBazaar connects farm supply and buyer demand digitally. Partner distributors and wholesalers use their own vehicles to claim farm stock, pick up loads from the listed farm location, and deliver directly to listed retailers.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-navy">2. Kilogram-Based Weighing</h2>
            <p className="mt-2">
              All farm posts, distributor claims, and retailer requirements are measured strictly in kilograms (kg) of live chicken. Final delivery quantities reflect actual weighed kilograms at handover.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-navy">3. Automated Status Updates</h2>
            <p className="mt-2">
              Distributors and wholesalers update fulfillment status inside the portal (Open → Claimed → Picked Up → Delivered) so retailers and ChickBazaar Admin have real-time visibility.
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
