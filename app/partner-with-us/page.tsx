import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Partner With Us",
  description: "Join ChickBazaar as a partner farm, poultry retailer, transporter, or enterprise buyer."
};

const partnerships = [
  {
    title: "Poultry Farms",
    text: "Supply live broiler chickens or partner on upcoming egg and chilled supply programs.",
    href: "/farm-partner",
    cta: "Apply As Farm Partner"
  },
  {
    title: "Retailers & Chicken Shops",
    text: "Register your shop to access daily rates, scheduled ordering, and delivery tracking.",
    href: "/register",
    cta: "Register Your Shop"
  },
  {
    title: "Enterprise & HoReCa Buyers",
    text: "Hotels, restaurants, caterers, and institutions looking for structured bulk procurement.",
    href: "/enterprise",
    cta: "Explore Enterprise"
  },
  {
    title: "Fleet & Logistics Partners",
    text: "Work with ChickBazaar on city-level farm pickup and chilled/live transportation.",
    href: "/contact",
    cta: "Contact Operations"
  }
];

export default function PartnerWithUsPage() {
  return (
    <>
      <PageHero eyebrow="Partner With Us" title="Build India's Poultry Network Together">
        Whether you raise birds, run a retail shop, operate a commercial kitchen, or manage transport fleets, ChickBazaar offers a structured partnership pathway.
      </PageHero>
      <Section>
        <div className="grid gap-6 sm:grid-cols-2">
          {partnerships.map((item) => (
            <div key={item.title} className="flex flex-col justify-between rounded-lg border border-slate-100 bg-white p-6 shadow-sm">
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
