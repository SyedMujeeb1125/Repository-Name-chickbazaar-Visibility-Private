import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "For Restaurants & Hotels",
  description: "Bulk poultry procurement for restaurants, hotels, caterers, and cloud kitchens."
};

const segments = [
  "Hotels & Resorts",
  "Restaurants & QSRs",
  "Cloud Kitchens",
  "Caterers & Event Companies",
  "Institutional Kitchens",
  "Food-Service Distributors"
];

export default function ForRestaurantsPage() {
  return (
    <>
      <PageHero eyebrow="HoReCa & Food Service" title="Consistent Poultry Supply for Kitchens That Never Stop">
        ChickBazaar supports commercial kitchens with scheduled bulk ordering, transparent weight-based billing, and centralized statements.
      </PageHero>
      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {segments.map((segment) => (
            <div key={segment} className="rounded-lg border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-navy">{segment}</h2>
              <p className="mt-2 text-sm text-slate-600">
                Multi-location ordering and scheduled delivery windows subject to city operational readiness.
              </p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/enterprise">Explore Enterprise Procurement</ButtonLink>
          <ButtonLink href="/contact" variant="ghost">Request Commercial Terms</ButtonLink>
        </div>
      </Section>
    </>
  );
}
