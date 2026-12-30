import Link from "next/link";
import { ArrowRight, ShieldCheck, Store, Truck, Users, Warehouse } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login Portals",
  description:
    "Separate CRM login portals for Farm Owners, Distributors, Wholesalers, Retailers, and Admin on ChickBazaar.",
};

const portals = [
  {
    title: "Farm Owners",
    desc: "1-click daily live chicken inventory update & pickup tracking.",
    href: "/login/farm",
    icon: Warehouse,
    accent: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Distributors",
    desc: "View farm stock by location, claim vehicle loads & deliver to retailers.",
    href: "/login/distributor",
    icon: Truck,
    accent: "bg-orange/10 text-orange",
  },
  {
    title: "Wholesalers",
    desc: "Update bulk requirements, source from farms & serve retail shops.",
    href: "/login/wholesaler",
    icon: Users,
    accent: "bg-indigo-50 text-indigo-700",
  },
  {
    title: "Retailers",
    desc: "Post daily live chicken requirement in 1 click & track fulfillment.",
    href: "/login/retailer",
    icon: Store,
    accent: "bg-blue-50 text-blue-700",
  },
  {
    title: "Admin Control Tower",
    desc: "Full ecosystem oversight across farms, vehicles, demand & accounts.",
    href: "/admin/login",
    icon: ShieldCheck,
    accent: "bg-slate-100 text-navy",
  },
];

export default function LoginHubPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
          ChickBazaar CRM Portals
        </p>
        <h1 className="mt-3 text-4xl font-extrabold text-navy">
          Choose Your Login Portal
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Every participant has a dedicated login and CRM dashboard tailored to their daily live chicken operations.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {portals.map(({ title, desc, href, icon: Icon, accent }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-orange hover:shadow-soft"
          >
            <div>
              <span className={`inline-flex h-11 w-11 items-center justify-center rounded-lg ${accent}`}>
                <Icon size={22} />
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-navy group-hover:text-orange">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-navy group-hover:text-orange">
              Login <ArrowRight size={15} />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-700">
        Don&apos;t have an account yet?{" "}
        <Link href="/register" className="font-bold text-orange hover:underline">
          Register your Farm, Distributorship, Wholesale Business, or Retail Shop →
        </Link>
      </div>
    </div>
  );
}
