import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "For Retailers",
  description: "Update your daily live chicken requirement in one click and get fulfilled by local distributors."
};

const benefits = [
  ["1-Click Daily Requirement", "Enter the live chicken weight you need today or tomorrow with a single tap."],
  ["Automatic Visibility to Distributors", "Wholesalers and distributors picking up from farms see your exact requirement right in their portal."],
  ["Live Status Updates", "Track when your requirement is Open, Claimed, Picked Up, or Delivered."],
  ["Simpler Daily Planning", "Avoid last-minute shortages by publishing your requirement before morning farm pickups begin."]
];

export default function ForRetailersPage() {
  return (
    <>
      <PageHero eyebrow="For Retailers & Chicken Shops" title="Post Your Daily Requirement in One Click">
        Tell ChickBazaar how many kilograms you need — distributors and wholesalers pick up from nearby farms and deliver straight to your shop.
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
          <ButtonLink href="/retailer">Open Retailer Requirement Portal</ButtonLink>
          <ButtonLink href="/register" variant="ghost">Register Your Shop</ButtonLink>
        </div>
      </Section>
    </>
  );
}
