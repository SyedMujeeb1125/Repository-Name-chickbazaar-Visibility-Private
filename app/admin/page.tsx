export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  TrendingUp,
  Truck,
  Users,
  Warehouse,
} from "lucide-react";
import { isAdminAuthenticated } from "@/lib/auth";
import { getMarketplaceSnapshot } from "@/lib/marketplace";
import {
  CHICKBAZAAR_MARGIN_PER_KG,
  formatInr,
  getBuyerRatePerKg,
  getPlatformProfit,
} from "@/lib/pricing";
import { getTodayRate } from "@/lib/rate-service";
import { supabase } from "@/lib/supabase";

async function safeSelect<T = any>(table: string, columns = "*"): Promise<T[]> {
  try {
    const { data, error } = await supabase.from(table).select(columns);
    if (error) return [];
    return (data ?? []) as T[];
  } catch {
    return [];
  }
}

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const [snapshot, crmAccounts, todayRate] = await Promise.all([
    getMarketplaceSnapshot(),
    safeSelect("crm_accounts", "id, role, status"),
    getTodayRate().catch(() => null),
  ]);

  const { summary, inventory, requirements, loads } = snapshot;

  const paperRate = todayRate && Number(todayRate.rate) > 0 ? Number(todayRate.rate) : null;
  const buyerRate = getBuyerRatePerKg(paperRate);

  const totalDemandKg = summary.totalRetailerDemandKg + summary.totalWholesalerDemandKg;
  const supplyBalanceKg = summary.availableSupplyKg - totalDemandKg;
  const coveragePct =
    totalDemandKg > 0
      ? Math.min(100, Math.round((summary.availableSupplyKg / totalDemandKg) * 100))
      : summary.availableSupplyKg > 0
        ? 100
        : 0;

  const estimatedProfit = getPlatformProfit(summary.claimedSupplyKg);
  const potentialProfit = getPlatformProfit(summary.totalSupplyKg);

  const countRole = (role: string) => crmAccounts.filter((a: any) => a.role === role).length;

  const alerts: { label: string; detail: string; href: string }[] = [];
  if (!paperRate) {
    alerts.push({
      label: "Today's paper rate is not published",
      detail: "Publish today's rate so CRM portals auto-calculate Farm & Buyer (+₹3/kg) prices.",
      href: "/admin/rates",
    });
  }
  if (totalDemandKg > summary.availableSupplyKg) {
    alerts.push({
      label: `Supply Deficit: ${Math.abs(supplyBalanceKg).toLocaleString("en-IN")} kg short`,
      detail: "Open buyer demand exceeds available farm stock.",
      href: "/admin/marketplace",
    });
  }
  if (summary.openRetailerCount > 0) {
    alerts.push({
      label: `${summary.openRetailerCount} open retailer requirement${summary.openRetailerCount === 1 ? "" : "s"}`,
      detail: "Waiting for a distributor or wholesaler with a vehicle to claim.",
      href: "/admin/marketplace",
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
            Automated Live Chicken Ecosystem
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-navy">
            Control Tower
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Zero manual dispatch. Farms post stock, buyers post demand, and ChickBazaar earns{" "}
            <strong className="text-navy">₹{CHICKBAZAAR_MARGIN_PER_KG}/kg</strong> automatically.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/rates"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-right shadow-sm transition hover:border-orange"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Private CRM Rate (Auto +₹3)
            </p>
            <p className="text-sm font-extrabold text-navy">
              {paperRate
                ? `Farm ${formatInr(paperRate)} → Buyer ${formatInr(buyerRate)}`
                : "Set Today's Rate →"}
            </p>
          </Link>
          <Link
            href="/admin/marketplace"
            className="inline-flex items-center gap-2 rounded-xl bg-orange px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange/90"
          >
            Live Marketplace <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wide">Available Farm Stock</span>
            <Warehouse size={18} className="text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy">
            {summary.availableSupplyKg.toLocaleString("en-IN")}{" "}
            <span className="text-base font-bold text-slate-400">kg</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">{summary.activeFarmPosts} active farm posts</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wide">Open Buyer Demand</span>
            <TrendingUp size={18} className="text-orange" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy">
            {totalDemandKg.toLocaleString("en-IN")}{" "}
            <span className="text-base font-bold text-slate-400">kg</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Retail: {summary.totalRetailerDemandKg.toLocaleString("en-IN")} kg · Wholesale:{" "}
            {summary.totalWholesalerDemandKg.toLocaleString("en-IN")} kg
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wide">Auto Margin Earned</span>
            <IndianRupee size={18} className="text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-emerald-700">
            {formatInr(estimatedProfit)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Potential on posted stock: {formatInr(potentialProfit)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wide">Registered Accounts</span>
            <Users size={18} className="text-navy" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy">{crmAccounts.length}</p>
          <p className="mt-1 text-xs text-slate-500">
            {countRole("farm_owner")} Farm · {countRole("distributor")} Dist ·{" "}
            {countRole("wholesaler")} Whol · {countRole("retailer")} Ret
          </p>
        </div>
      </div>

      {/* Supply vs Demand + Action Queue */}
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-navy">Live Supply vs. Demand</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Real-time automated balance — distributors claim directly with their own vehicles
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                supplyBalanceKg >= 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {supplyBalanceKg >= 0
                ? `+${supplyBalanceKg.toLocaleString("en-IN")} kg Surplus`
                : `${supplyBalanceKg.toLocaleString("en-IN")} kg Deficit`}
            </span>
          </div>

          <div className="mt-5">
            <div className="mb-1.5 flex justify-between text-xs font-semibold text-slate-600">
              <span>Demand Coverage</span>
              <span>{coveragePct}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${
                  coveragePct >= 100
                    ? "bg-emerald-500"
                    : coveragePct >= 60
                      ? "bg-orange"
                      : "bg-red-500"
                }`}
                style={{ width: `${coveragePct}%` }}
              />
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <Truck size={16} className="shrink-0 text-orange" />
            <span>
              <strong>{summary.activeLoads}</strong> active vehicle claims (
              {summary.claimedSupplyKg.toLocaleString("en-IN")} kg claimed by partner distributors &amp; wholesalers).
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="text-orange" />
            <h2 className="text-lg font-extrabold text-navy">Action Alerts</h2>
          </div>

          {alerts.length === 0 ? (
            <div className="mt-5 flex items-center gap-3 rounded-lg bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
              <CheckCircle2 size={18} />
              Everything is balanced and automated.
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {alerts.map((alert) => (
                <Link
                  key={alert.label}
                  href={alert.href}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 transition hover:border-orange/40 hover:bg-orange/5"
                >
                  <div>
                    <p className="text-sm font-bold text-navy">{alert.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{alert.detail}</p>
                  </div>
                  <ArrowRight size={15} className="shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Live Feeds */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-navy">Farm Posts ({inventory.length})</h2>
          {inventory.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No farm stock posted yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {inventory.slice(0, 5).map((item) => {
                const farmRate = item.indicative_rate_per_kg ? Number(item.indicative_rate_per_kg) : null;
                const bRate = getBuyerRatePerKg(farmRate);
                return (
                  <div key={item.id} className="py-2.5 text-sm">
                    <div className="flex justify-between gap-2">
                      <p className="font-bold text-navy">{item.farm_name}</p>
                      <p className="font-extrabold text-emerald-700">
                        {Number(item.total_weight_kg).toLocaleString("en-IN")} kg
                      </p>
                    </div>
                    <p className="text-xs text-slate-500">
                      {item.location}
                      {farmRate ? ` · Farm ${formatInr(farmRate)} → Buyer ${formatInr(bRate)}` : ""}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-navy">Buyer Requirements ({requirements.length})</h2>
          {requirements.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No daily requirements posted yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {requirements.slice(0, 5).map((req) => (
                <div key={req.id} className="py-2.5 text-sm">
                  <div className="flex justify-between gap-2">
                    <p className="font-bold text-navy">{req.business_name}</p>
                    <p className="font-extrabold text-orange">
                      {Number(req.required_weight_kg).toLocaleString("en-IN")} kg
                    </p>
                  </div>
                  <p className="text-xs capitalize text-slate-500">
                    {req.party_type} · {req.location} · {req.status.replace("_", " ")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-navy">Vehicle Claims ({loads.length})</h2>
          {loads.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No vehicle claims recorded yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {loads.slice(0, 5).map((load) => (
                <div key={load.id} className="py-2.5 text-sm">
                  <div className="flex justify-between gap-2">
                    <p className="font-bold text-navy">{load.distributor_name}</p>
                    <p className="font-extrabold text-emerald-700">
                      +{formatInr(getPlatformProfit(load.claimed_weight_kg))}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500">
                    {load.vehicle_number} · {Number(load.claimed_weight_kg).toLocaleString("en-IN")} kg
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
