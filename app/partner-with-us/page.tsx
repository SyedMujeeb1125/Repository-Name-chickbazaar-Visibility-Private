import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Partner With Us",
  description:
    "Join ChickBazaar as a Farm Owner, Distributor with vehicles, Wholesaler, or Retailer.",
};

const partnerships = [
  {
    title: "Farm Owners",
    text: "Publish your available live chicken inventory (kg) in one click and get matched immediately with vehicle-backed buyers.",
    href: "/register?role=farm_owner",
    cta: "Register Farm",
  },
  {
    title: "Distributors (With Vehicles)",
    text: "See live farm availability by location, claim loads in kilograms, and deliver directly to listed retail shops.",
    href: "/register?role=distributor",
    cta: "Register as Distributor",
  },
  {
    title: "Wholesalers",
    text: "Update daily bulk requirements in one click, source directly from farms, and manage retail fulfillment from one CRM.",
    href: "/register?role=wholesaler",
    cta: "Register as Wholesaler",
  },
  {
    title: "Retailers & Chicken Shops",
    text: "Post your daily live chicken (kg) requirement in seconds and track when a distributor picks up and delivers.",
    href: "/register?role=retailer",
    cta: "Register Your Shop",
  },
];

export default function PartnerWithUsPage() {
  return (
    <>
      <PageHero eyebrow="Partner With Us" title="Join India's Automated Live Chicken Ecosystem">
        Every role gets a dedicated login, private CRM pricing, and a 1-click dashboard built for daily live chicken trading in kilograms (kg).
      </PageHero>
      <Section>
        <div className="grid gap-6 sm:grid-cols-2">
          {partnerships.map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
            >
              <div>
                <h2 className="text-xl font-extrabold text-navy">{item.title}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">{item.text}</p>
              </div>
              <div className="mt-6">
                <ButtonLink href={item.href}>{item.cta}</ButtonLink>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
