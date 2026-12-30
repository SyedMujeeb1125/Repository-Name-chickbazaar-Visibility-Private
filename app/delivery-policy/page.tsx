import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Delivery Policy",
  description: "Delivery windows, cut-off times, weight confirmation, and proof of delivery policy for ChickBazaar."
};

export default function DeliveryPolicyPage() {
  return (
    <>
      <PageHero eyebrow="Policy" title="Delivery Policy">
        How ChickBazaar schedules, dispatches, weighs, and confirms poultry deliveries.
      </PageHero>
      <Section>
        <div className="mx-auto max-w-3xl space-y-6 text-sm leading-7 text-slate-700">
          <div>
            <h2 className="text-lg font-extrabold text-navy">1. Service Areas &amp; Cut-Off Times</h2>
            <p className="mt-2">
              Deliveries are available within active city service zones only. Orders placed before the published cut-off time are scheduled within the eligible delivery window; orders after cut-off move to the next operating day.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-navy">2. Weighing &amp; Proof of Delivery</h2>
            <p className="mt-2">
              Actual delivered weight is recorded at delivery and used to generate the final invoice. Drivers may capture proof-of-delivery records as part of the delivery workflow.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-navy">3. Chilled Supply Chain Standards</h2>
            <p className="mt-2">
              As ChickBazaar rolls out processed poultry products, transportation and storage are designed around chilled (non-frozen) handling with batch traceability and configurable temperature monitoring.
            </p>
          </div>
          <p className="rounded-lg bg-slate-50 p-4 text-xs text-slate-500">
            Note: Applicable FSSAI, transport, and food-safety compliance procedures must be validated by qualified regulatory advisors before operating each facility or route.
          </p>
        </div>
      </Section>
    </>
  );
}
