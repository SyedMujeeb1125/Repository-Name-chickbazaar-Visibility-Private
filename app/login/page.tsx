import Link from "next/link";
import { ArrowRight, Building2, Store, Truck, Warehouse } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Partner Login",
  description:
    "Sign in to your ChickBazaar portal as a Farm Owner, Distributor, Wholesaler, or Retailer.",
};

const portals = [
  {
    title: "Farm Owners",
    desc: "Publish daily live chicken availability in kilograms and track vehicle pickups.",
    href: "/login/farm",
    icon: Warehouse,
    accent: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Distributors",
    desc: "View farm stock by location, claim loads for your vehicles, and deliver by territory slot.",
    href: "/login/distributor",
    icon: Truck,
    accent: "bg-orange/10 text-orange",
  },
  {
    title: "Wholesalers",
    desc: "Post bulk daily requirements, source from farms, and manage retail fulfillment.",
    href: "/login/wholesaler",
    icon: Building2,
    accent: "bg-indigo-50 text-indigo-700",
  },
  {
    title: "Retailers",
    desc: "Submit daily live chicken requirements before 5:00 AM IST with your preferred delivery slot.",
    href: "/login/retailer",
    icon: Store,
    accent: "bg-blue-50 text-blue-700",
  },
];

export default function LoginHubPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
          Partner Portals
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-navy">
          Choose Your Login Portal
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Select your business role to access your private daily workspace.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {portals.map(({ title, desc, href, icon: Icon, accent }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-orange hover:shadow-soft"
          >
            <div>
              <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
                <Icon size={22} />
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-navy group-hover:text-orange">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-navy group-hover:text-orange">
              Continue to Login <ArrowRight size={15} />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
        New to ChickBazaar?{" "}
        <Link href="/register" className="font-bold text-orange hover:underline">
          Register your business account →
        </Link>
      </div>
    </div>
  );
}
