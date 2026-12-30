import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Poultry Products",
  description: "Explore live broiler chicken and planned chilled poultry and egg product categories on ChickBazaar."
};

const categories = [
  { name: "Live Broiler Chicken", status: "Active", description: "Fresh live broiler chickens sourced from verified partner farms and billed on actual delivered weight." },
  { name: "Whole Dressed Chicken (Chilled)", status: "Planned / City Rollout", description: "Non-frozen chilled whole dressed poultry prepared for retail and HoReCa distribution." },
  { name: "Skinless & Curry-Cut Chicken (Chilled)", status: "Planned / City Rollout", description: "Chilled cut portions managed with batch traceability and temperature-controlled logistics." },
  { name: "Boneless & Portions (Chilled)", status: "Planned / City Rollout", description: "Portion-specific chilled poultry products for restaurants, hotels, and institutions." },
  { name: "Farm Eggs (Bulk & Retail)", status: "Planned / City Rollout", description: "Graded table eggs managed as a separate product category on shared logistics and billing infrastructure." }
];

export default function ProductsPage() {
  return (
    <>
      <PageHero eyebrow="Product Catalogue" title="Poultry Products Built for Indian Commerce">
        Availability depends on your active city and service zone. Only operationally active products are enabled for ordering.
      </PageHero>
      <Section>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat.name} className="rounded-lg border border-slate-100 bg-white p-6 shadow-sm">
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                  cat.status === "Active"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {cat.status}
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-navy">{cat.name}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{cat.description}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/order-chicken">Order Live Broiler Chicken</ButtonLink>
          <ButtonLink href="/contact" variant="ghost">Enquire For Bulk Supply</ButtonLink>
        </div>
      </Section>
    </>
  );
}
