import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "For Farm Owners",
  description: "Update your daily live chicken inventory in one click and reach verified distributors and wholesalers."
};

const benefits = [
  ["1-Click Daily Inventory", "Post 500 kg, 1,000 kg, 5,000 kg or custom live chicken stock available at your farm location in seconds."],
  ["Instant Visibility", "Your available stock is immediately visible to wholesalers and distributors who have vehicles ready to pick up."],
  ["Real-Time Claim Tracking", "See how much weight has been claimed, by which distributor and vehicle, and how much remains unsold."],
  ["No Unnecessary Middlemen Delays", "Coordinate faster farm-gate clearance while ChickBazaar oversees the marketplace ecosystem."]
];

export default function ForFarmersPage() {
  return (
    <>
      <PageHero eyebrow="For Farm Owners" title="Publish Your Daily Stock in One Click">
        When your farm has 5,000 kg ready, post it once on ChickBazaar — wholesalers and distributors with vehicles see it immediately.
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
          <ButtonLink href="/farm">Open Farm Owners Dashboard</ButtonLink>
          <ButtonLink href="/farm-partner" variant="ghost">Register Your Farm</ButtonLink>
        </div>
      </Section>
    </>
  );
}
