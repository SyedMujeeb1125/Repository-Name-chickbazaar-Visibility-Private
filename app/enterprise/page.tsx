import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Enterprise & Bulk Buyers",
  description:
    "Automated bulk live chicken procurement in kilograms (kg) with private CRM pricing and reliable vehicle-backed sourcing.",
};

const capabilities = [
  ["Bulk Live Chicken Sourcing (kg)", "Post daily bulk kg requirements in one click and gain immediate visibility across active farm inventory."],
  ["Private Rate Transparency", "View your exact daily buying rate directly inside your authenticated CRM portal — never exposed publicly."],
  ["Partner Vehicle Fulfillment", "Coordinate farm pickups seamlessly using distributor and wholesaler vehicles connected on the platform."],
  ["Real-Time Status Tracking", "Track every requirement automatically from Open → Claimed → Picked Up → Delivered."],
];

export default function EnterprisePage() {
  return (
    <>
      <PageHero eyebrow="Bulk Procurement" title="Scale Live Chicken Sourcing in Kilograms">
        Built for high-volume wholesalers, distributors, and commercial buyers who need real-time visibility into farm-gate supply.
      </PageHero>
      <Section>
        <div className="grid gap-6 sm:grid-cols-2">
          {capabilities.map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h2 className="text-xl font-extrabold text-navy">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/register?role=wholesaler">Register as Wholesaler</ButtonLink>
          <ButtonLink href="/login/wholesaler" variant="ghost">Wholesaler Login</ButtonLink>
        </div>
      </Section>
    </>
  );
}
