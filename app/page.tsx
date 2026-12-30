import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Store,
  Truck,
  Warehouse,
} from "lucide-react";
import { Section } from "@/components/section";
import { getMarketplaceSnapshot } from "@/lib/marketplace";

export const dynamic = "force-dynamic";

const dashboards = [
  {
    title: "Farm Owners CRM",
    eyebrow: "Supply Side",
    description:
      "Separate login for farm owners. Publish today's available live chicken inventory in one click (e.g. 5,000 kg) and monitor vehicle pickups.",
    href: "/login/farm",
    cta: "Farm Owner Login",
    icon: Warehouse,
    accent: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Distributors CRM",
    eyebrow: "Pickup & Delivery",
    description:
      "Separate login for distributors with vehicles. Browse farm stock by location, claim loads, view retailer requirements, and deliver.",
    href: "/login/distributor",
    cta: "Distributor Login",
    icon: Truck,
    accent: "bg-orange/10 text-orange",
  },
  {
    title: "Wholesalers CRM",
    eyebrow: "Bulk Procurement",
    description:
      "Separate login for wholesalers. Post daily bulk requirements in 1 click, source directly from farms, and fulfill retail shop orders.",
    href: "/login/wholesaler",
    cta: "Wholesaler Login",
    icon: Building2,
    accent: "bg-indigo-50 text-indigo-700",
  },
  {
    title: "Retailers CRM",
    eyebrow: "Demand Side",
    description:
      "Separate login for chicken shops and retailers. Update your daily live chicken requirement in 1 click and track delivery status.",
    href: "/login/retailer",
    cta: "Retailer Login",
    icon: Store,
    accent: "bg-blue-50 text-blue-700",
  },
  {
    title: "Admin Control Tower",
    eyebrow: "Ecosystem Management",
    description:
      "Dedicated admin login to oversee all registered CRM accounts, total farm supply vs. demand, active vehicle loads, and deliveries.",
    href: "/admin/login",
    cta: "Admin Login",
    icon: ShieldCheck,
    accent: "bg-slate-100 text-navy",
  },
];

const flowSteps = [
  {
    step: "01",
    title: "Farm Owner Posts 5,000 kg",
    detail:
      "A farm owner opens the Farm Dashboard and updates daily available stock with one click — showing weight, location, and optional indicative rate.",
  },
  {
    step: "02",
    title: "Retailers Update Daily Demand",
    detail:
      "Chicken shops and retailers update their daily live chicken (kg) requirement in one click. Every open requirement is listed cleanly inside the portal.",
  },
  {
    step: "03",
    title: "Distributors Claim & Pick Up",
    detail:
      "Wholesalers and distributors with vehicles see exact farm availability by location, match their own requirement plus retailer orders, and load up.",
  },
  {
    step: "04",
    title: "Deliver & Complete the Loop",
    detail:
      "Distributors deliver directly to the listed retailers and mark loads delivered — while ChickBazaar Admin oversees the entire ecosystem.",
  },
];

export default async function Home() {
  const snapshot = await getMarketplaceSnapshot();
  const { summary, schemaReady } = snapshot;

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,0,0.22),transparent_45%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-orange">
              Live Chicken Ecosystem Marketplace
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              One-Click Supply, Demand &amp; Live Chicken Delivery.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/80">
              ChickBazaar connects <strong className="text-white">farm owners</strong>,{" "}
              <strong className="text-white">distributors &amp; wholesalers with vehicles</strong>, and{" "}
              <strong className="text-white">retailers</strong> in a single automated,{" "}
              <strong className="text-white">kg-only</strong> live chicken ecosystem.
              Daily rates are private inside registered CRM portals only.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/farm"
                className="inline-flex items-center gap-2 rounded-md bg-orange px-5 py-3 text-sm font-bold text-white transition hover:bg-orange/90"
              >
                Post Farm Inventory <ArrowRight size={16} />
              </Link>
              <Link
                href="/distributor"
                className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-bold text-navy transition hover:bg-slate-100"
              >
                Browse Farm Stock
              </Link>
              <Link
                href="/retailer"
                className="inline-flex items-center gap-2 rounded-md border border-white/25 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Post Retailer Demand
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-white/15 bg-white/5 p-6 backdrop-blur sm:p-7">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange">
                Live Marketplace Snapshot
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/70">
                <MapPin size={14} /> Active Ecosystem
              </span>
            </div>

            {schemaReady ? (
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-white/10 p-4">
                  <p className="text-xs text-white/70">Available Farm Stock</p>
                  <p className="mt-2 text-2xl font-extrabold">
                    {summary.availableSupplyKg.toLocaleString("en-IN")} kg
                  </p>
                </div>
                <div className="rounded-lg bg-white/10 p-4">
                  <p className="text-xs text-white/70">Retailer Demand</p>
                  <p className="mt-2 text-2xl font-extrabold">
                    {summary.totalRetailerDemandKg.toLocaleString("en-IN")} kg
                  </p>
                </div>
                <div className="rounded-lg bg-white/10 p-4">
                  <p className="text-xs text-white/70">Wholesaler Demand</p>
                  <p className="mt-2 text-2xl font-extrabold">
                    {summary.totalWholesalerDemandKg.toLocaleString("en-IN")} kg
                  </p>
                </div>
                <div className="rounded-lg bg-white/10 p-4">
                  <p className="text-xs text-white/70">Active Farm Posts</p>
                  <p className="mt-2 text-2xl font-extrabold">{summary.activeFarmPosts}</p>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-lg border border-white/15 bg-white/10 p-5">
                <p className="font-bold text-white">Marketplace Ready for Live Activation</p>
                <p className="mt-2 text-sm leading-6 text-white/75">
                  Apply migration <code className="rounded bg-black/30 px-1.5 py-0.5 text-xs">202612300002_live_chicken_marketplace.sql</code> in Supabase to enable live 1-click farm supply and retailer demand sync.
                </p>
              </div>
            )}

            <div className="mt-6 flex items-center gap-2 text-xs text-white/70">
              <CheckCircle2 size={15} className="text-emerald-400" />
              No fake numbers — live totals update directly from real submissions.
            </div>
          </div>
        </div>
      </section>

      <Section className="bg-slate-50">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange">
            Four Connected Dashboards
          </p>
          <h2 className="mt-3 text-3xl font-extrabold text-navy sm:text-4xl">
            Every participant gets a focused, 1-click portal.
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {dashboards.map(({ title, eyebrow, description, href, cta, icon: Icon, accent }) => (
            <div
              key={title}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-soft"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className={`grid h-11 w-11 place-items-center rounded-lg ${accent}`}>
                    <Icon size={22} />
                  </span>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                    {eyebrow}
                  </span>
                </div>
                <h3 className="mt-5 text-2xl font-extrabold text-navy">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
              </div>
              <div className="mt-6">
                <Link
                  href={href}
                  className="inline-flex items-center gap-2 text-sm font-bold text-orange hover:underline"
                >
                  {cta} <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange">
            How The Ecosystem Works
          </p>
          <h2 className="mt-3 text-3xl font-extrabold text-navy sm:text-4xl">
            From farm gate to retail shop in one connected loop.
          </h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {flowSteps.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-navy text-xs font-extrabold text-white">
                {item.step}
              </span>
              <h3 className="mt-4 text-lg font-extrabold text-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="bg-slate-50">
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl bg-navy p-8 text-white sm:p-10 lg:flex-row lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-orange">
              <Building2 size={15} /> Built for Scale
            </p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Manage your daily poultry business without endless phone calls.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-md bg-orange px-5 py-3 text-sm font-bold text-white transition hover:bg-orange/90"
            >
              Register Business
            </Link>
            <Link
              href="/how-it-works"
              className="rounded-md border border-white/25 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Learn More
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
