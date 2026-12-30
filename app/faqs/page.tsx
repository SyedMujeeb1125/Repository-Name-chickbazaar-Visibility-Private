import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Frequently asked questions about ordering, billing, delivery, and farm partnerships on ChickBazaar."
};

const faqs = [
  {
    q: "How is the final invoice amount calculated?",
    a: "Order placement shows an estimated amount based on the indicative daily rate and requested weight. Final billing is calculated using the actual delivered weight recorded at delivery."
  },
  {
    q: "When can I place orders for same-day or next-day delivery?",
    a: "Available delivery dates and booking cut-off times are enforced by the platform based on your city's operating schedule in IST (Asia/Kolkata)."
  },
  {
    q: "Do retailers see which farm supplied their order?",
    a: "No. ChickBazaar acts as a single procurement point. Farm identity is kept confidential and managed by operations."
  },
  {
    q: "How are online payments verified?",
    a: "All online payments are verified server-side against trusted payment gateway signatures and capture status before an order is marked paid."
  },
  {
    q: "Are eggs and chilled poultry cuts available in every city?",
    a: "Product availability depends on city-level operational readiness. Currently live broiler chicken is the primary active category, with chilled cuts and eggs configured for progressive rollout."
  }
];

export default function FaqsPage() {
  return (
    <>
      <PageHero eyebrow="FAQs" title="Frequently Asked Questions">
        Clear answers on ordering, pricing, payments, delivery, and partnerships.
      </PageHero>
      <Section>
        <div className="mx-auto grid max-w-4xl gap-4">
          {faqs.map((item) => (
            <div key={item.q} className="rounded-lg border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-navy">{item.q}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
