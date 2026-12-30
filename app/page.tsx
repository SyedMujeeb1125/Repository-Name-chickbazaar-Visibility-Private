import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Store,
  Truck,
  Warehouse,
} from "lucide-react";
import { Section } from "@/components/section";
import { getMarketplaceSnapshot } from "@/lib/marketplace";

export const dynamic = "force-dynamic";

const portals = [
  {
    eyebrow: "Supply",
    title: "Farm Owners",
    description:
      "Publish ready live chicken weight in kilograms daily and get matched directly with partner buyers looking to lift from your location.",
    href: "/login/farm",
    cta: "Farm Owner Portal",
    icon: Warehouse,
    accent: "bg-emerald-50 text-emerald-700",
  },
  {
    eyebrow: "Logistics & Trade",
    title: "Distributors",
    description:
      "View live farm availability across Bengaluru, book loads for your own vehicles, and deliver to retail shops by territory and time slot.",
    href: "/login/distributor",
    cta: "Distributor Portal",
    icon: Truck,
    accent: "bg-orange/10 text-orange",
  },
  {
    eyebrow: "Bulk Buying",
    title: "Wholesalers",
    description:
      "Post daily bulk kilogram requirements, secure farm-gate stock at your private partner rate, and coordinate retail fulfillment in one workspace.",
    href: "/login/wholesaler",
    cta: "Wholesaler Portal",
    icon: Building2,
    accent: "bg-indigo-50 text-indigo-700",
  },
  {
    eyebrow: "Retail Shops",
    title: "Retailers",
    description:
      "Submit your daily live chicken requirement in kilograms before 5:00 AM IST, select your preferred morning delivery slot, and track status.",
    href: "/login/retailer",
    cta: "Retailer Portal",
    icon: Store,
    accent: "bg-blue-50 text-blue-700",
  },
];

const dailyCycle = [
  {
    step: "01",
    time: "Paper Rate Release",
    title: "Daily Market Opens",
    detail:
      "Private daily rates unlock inside registered partner portals based on the day's benchmark paper rate.",
  },
  {
    step: "02",
    time: "Until 5:00 AM IST",
    title: "Demand & Supply Posted",
    detail:
      "Farm owners post available stock in kilograms while retailers and wholesalers submit their daily requirements.",
  },
  {
    step: "03",
    time: "5:00 AM Cutoff",
    title: "Loads Claimed by Territory",
    detail:
      "Distributors and wholesalers book farm loads for their vehicles and match open retail orders in their service zone.",
  },
  {
    step: "04",
    time: "Morning Slots",
    title: "Scheduled Delivery",
    detail:
      "Stock is lifted from farms and delivered to retail shops within each shop's chosen morning window.",
  },
];

export default async function Home() {
  const snapshot = await getMarketplaceSnapshot();
  const { summary } = snapshot;

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,0,0.22),transparent_45%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-orange">
              <MapPin size={13} /> India&apos;s B2B Poultry Marketplace · Live in Bengaluru
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
              Direct Farm-to-Shop Live Chicken Supply.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/80">
              India&apos;s B2B live chicken trading platform — connecting farms,
              vehicle-backed distributors, wholesalers, and retail shops strictly in
              kilograms. Currently live in Bengaluru, expanding across India.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-orange px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange/90"
              >
                Create Business Account <ArrowRight size={16} />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Partner Login
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-white/70">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> Kilogram-based live trading
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> Private partner pricing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> Territory-based delivery slots
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur sm:p-7">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange">
                {summary.availableSupplyKg > 0 || summary.totalRetailerDemandKg > 0
                  ? "Live Marketplace Activity"
                  : "Operating Standards"}
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/70">
                <Clock size={13} /> 5:00 AM Cutoff
              </span>
            </div>

            {summary.availableSupplyKg > 0 || summary.totalRetailerDemandKg > 0 ? (
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-xs text-white/70">Available Farm Supply</p>
                  <p className="mt-2 text-2xl font-extrabold">
                    {summary.availableSupplyKg.toLocaleString("en-IN")} kg
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-xs text-white/70">Retailer Demand</p>
                  <p className="mt-2 text-2xl font-extrabold">
                    {summary.totalRetailerDemandKg.toLocaleString("en-IN")} kg
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-xs text-white/70">Wholesale Demand</p>
                  <p className="mt-2 text-2xl font-extrabold">
                    {summary.totalWholesalerDemandKg.toLocaleString("en-IN")} kg
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-xs text-white/70">Active Farm Posts</p>
                  <p className="mt-2 text-2xl font-extrabold">{summary.activeFarmPosts}</p>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-sm font-bold text-white">Kilogram-Based Trading</p>
                  <p className="mt-1 text-xs text-white/70">
                    Every listing, load claim, and delivery is measured strictly in kg.
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-sm font-bold text-white">5:00 AM Daily Order Cutoff</p>
                  <p className="mt-1 text-xs text-white/70">
                    Requirements stay open from daily paper rate release until 5:00 AM IST.
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-sm font-bold text-white">Direct Farm-to-Shop Dispatch</p>
                  <p className="mt-1 text-xs text-white/70">
                    Verified partner vehicles lift from farms and deliver on chosen morning slots.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4 text-xs">
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-300">
                ● Bengaluru Live
              </span>
              <span className="text-white/60">
                Hyderabad · Pune · Chennai launching soon
              </span>
            </div>
          </div>
        </div>
      </section>

      <Section className="bg-slate-50">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
            Four Partner Portals
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Purpose-built workspaces for every role in the trade.
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {portals.map(({ eyebrow, title, description, href, cta, icon: Icon, accent }) => (
            <div
              key={title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:border-slate-300 hover:shadow-soft"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className={`grid h-11 w-11 place-items-center rounded-xl ${accent}`}>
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
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
            Daily Operating Rhythm
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Structured around how India&apos;s live poultry market actually moves.
          </h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {dailyCycle.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-xs font-extrabold text-white">
                  {item.step}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-orange">
                  {item.time}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-extrabold text-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="bg-slate-50">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-navy p-8 text-white sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
              Get Onboarded
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Run your daily live chicken supply from one reliable platform.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-lg bg-orange px-6 py-3 text-sm font-bold text-white transition hover:bg-orange/90"
            >
              Register Business
            </Link>
            <Link
              href="/how-it-works"
              className="rounded-lg border border-white/25 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              How It Works
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
