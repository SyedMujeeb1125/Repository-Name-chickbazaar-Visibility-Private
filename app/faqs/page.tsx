import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "FAQs",
  description:
    "Frequently asked questions about ChickBazaar's live chicken (kg) marketplace, private CRM pricing, and vehicle-backed delivery.",
};

const faqs = [
  {
    q: "How are quantities measured on ChickBazaar?",
    a: "All supply posts, buyer requirements, and vehicle loads on ChickBazaar are strictly measured in kilograms (kg) of live chicken.",
  },
  {
    q: "Are prices visible publicly on the website?",
    a: "No. Daily live chicken rates are private and visible only inside authenticated CRM portals for registered Farm Owners, Distributors, Wholesalers, and Retailers.",
  },
  {
    q: "How does ChickBazaar pricing work?",
    a: "Pricing follows the daily paper rate set for live chicken. ChickBazaar automatically applies a fixed ₹3/kg platform margin between the farm rate and the wholesaler/distributor rate.",
  },
  {
    q: "Who handles pickup and delivery vehicles?",
    a: "Partner distributors and wholesalers use their own vehicles to claim and pick up live chicken from farms and deliver directly to listed retailers.",
  },
  {
    q: "What can I trade on ChickBazaar right now?",
    a: "ChickBazaar currently focuses exclusively on live chicken trading in kilograms (kg) — connecting farm owners, distributors, wholesalers, and retailers through 1-click daily updates.",
  },
];

export default function FaqsPage() {
  return (
    <>
      <PageHero eyebrow="FAQs" title="Frequently Asked Questions">
        Clear answers about ChickBazaar&apos;s live chicken (kg) marketplace, private CRM pricing, and automated daily operations.
      </PageHero>
      <Section>
        <div className="mx-auto grid max-w-4xl gap-4">
          {faqs.map((item) => (
            <div key={item.q} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-navy">{item.q}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
