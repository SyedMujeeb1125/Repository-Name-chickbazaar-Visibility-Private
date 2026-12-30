export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Truck,
  Users,
  Warehouse,
} from "lucide-react";
import { isAdminAuthenticated } from "@/lib/auth";
import { getMarketplaceSnapshot } from "@/lib/marketplace";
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

  const [snapshot, crmAccounts, orders, retailers, farmPartners, ledger, todayRate] =
    await Promise.all([
      getMarketplaceSnapshot(),
      safeSelect("crm_accounts", "id, role, status"),
      safeSelect("orders"),
      safeSelect("retailers"),
      safeSelect("farm_partners"),
      safeSelect("retailer_ledger", "debit, credit"),
      getTodayRate().catch(() => null),
    ]);

  const { summary, inventory, requirements } = snapshot;

  // Smart supply-vs-demand balance
  const totalDemandKg = summary.totalRetailerDemandKg + summary.totalWholesalerDemandKg;
  const supplyBalanceKg = summary.availableSupplyKg - totalDemandKg;
  const coveragePct =
    totalDemandKg > 0
      ? Math.min(100, Math.round((summary.availableSupplyKg / totalDemandKg) * 100))
      : summary.availableSupplyKg > 0
        ? 100
        : 0;

  // Role breakdown from CRM accounts
  const countRole = (role: string) =>
    crmAccounts.filter((a: any) => a.role === role).length;

  // Legacy financial metrics
  const totalRevenue = orders.reduce(
    (sum: number, o: any) => sum + Number(o.final_amount ?? 0),
    0
  );
  const totalCollected = ledger.reduce(
    (sum: number, r: any) => sum + Number(r.credit ?? 0),
    0
  );
  const ledgerOutstanding = ledger.reduce(
    (sum: number, r: any) => sum + Number(r.debit ?? 0) - Number(r.credit ?? 0),
    0
  );

  // Actionable smart alerts
  const pendingRetailers = retailers.filter((r: any) => r.status === "new").length;
  const pendingFarms = farmPartners.filter((f: any) => f.status === "new").length;
  const alerts: { label: string; detail: string; href: string; tone: "amber" | "red" | "blue" }[] = [];

  if (totalDemandKg > summary.availableSupplyKg) {
    alerts.push({
      label: `Supply Deficit: ${Math.abs(supplyBalanceKg).toLocaleString("en-IN")} kg short`,
      detail: "Open demand exceeds available farm inventory. Contact partner farms to post stock.",
      href: "/admin/marketplace",
      tone: "red",
    });
  }
  if (summary.openRetailerCount > 0) {
    alerts.push({
      label: `${summary.openRetailerCount} open retailer requirement${summary.openRetailerCount === 1 ? "" : "s"}`,
      detail: "Awaiting distributor or wholesaler vehicle assignment.",
      href: "/admin/marketplace",
      tone: "amber",
    });
  }
  if (pendingRetailers > 0) {
    alerts.push({
      label: `${pendingRetailers} retailer approval${pendingRetailers === 1 ? "" : "s"} pending`,
      detail: "Review GST details and approve new shop accounts.",
      href: "/admin/retailers",
      tone: "blue",
    });
  }
  if (pendingFarms > 0) {
    alerts.push({
      label: `${pendingFarms} farm partner approval${pendingFarms === 1 ? "" : "s"} pending`,
      detail: "Verify capacity and approve new farm suppliers.",
      href: "/admin/farms",
      tone: "blue",
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
            ChickBazaar Control Tower
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-navy">
            Ecosystem Intelligence
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live supply, demand, CRM accounts, fleet loads, and finance in one command center.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-right shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Today&apos;s Rate
            </p>
            <p className="text-lg font-extrabold text-navy">
              {todayRate && Number(todayRate.rate) > 0
                ? `₹${Number(todayRate.rate).toFixed(0)} / kg`
                : "Not Published"}
            </p>
          </div>
          <Link
            href="/admin/marketplace"
            className="inline-flex items-center gap-2 rounded-xl bg-orange px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange/90"
          >
            Live Marketplace <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wide">Available Farm Supply</span>
            <Warehouse size={18} className="text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy">
            {summary.availableSupplyKg.toLocaleString("en-IN")} <span className="text-base font-bold text-slate-400">kg</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">{summary.activeFarmPosts} active farm posts</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wide">Total Open Demand</span>
            <TrendingUp size={18} className="text-orange" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy">
            {totalDemandKg.toLocaleString("en-IN")} <span className="text-base font-bold text-slate-400">kg</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Retailer: {summary.totalRetailerDemandKg.toLocaleString("en-IN")} kg · Wholesale: {summary.totalWholesalerDemandKg.toLocaleString("en-IN")} kg
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wide">Active Vehicle Loads</span>
            <Truck size={18} className="text-blue-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy">{summary.activeLoads}</p>
          <p className="mt-1 text-xs text-slate-500">
            {summary.claimedSupplyKg.toLocaleString("en-IN")} kg claimed for pickup
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wide">CRM Accounts</span>
            <Users size={18} className="text-navy" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy">{crmAccounts.length}</p>
          <p className="mt-1 text-xs text-slate-500">
            {countRole("farm_owner")} Farms · {countRole("distributor")} Dist · {countRole("wholesaler")} Whol · {countRole("retailer")} Ret
          </p>
        </div>
      </div>

      {/* Supply vs Demand Balance + Smart Action Queue */}
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-navy">Supply vs. Demand Health</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Real-time live chicken balance across posted farms and buyers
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

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-100 pt-5 text-center">
            <div>
              <p className="text-[11px] font-semibold uppercase text-slate-500">Revenue</p>
              <p className="mt-1 text-lg font-extrabold text-navy">
                ₹{totalRevenue.toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-slate-500">Collected</p>
              <p className="mt-1 text-lg font-extrabold text-emerald-700">
                ₹{totalCollected.toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-slate-500">Outstanding</p>
              <p className="mt-1 text-lg font-extrabold text-red-600">
                ₹{ledgerOutstanding.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="text-orange" />
            <h2 className="text-lg font-extrabold text-navy">Smart Action Queue</h2>
          </div>

          {alerts.length === 0 ? (
            <div className="mt-5 flex items-center gap-3 rounded-lg bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
              <CheckCircle2 size={18} />
              All clear — no pending approvals or unmatched alerts right now.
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

      {/* Live Marketplace Feeds */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-navy">Latest Farm Inventory</h2>
            <Link href="/admin/marketplace" className="text-xs font-bold text-orange hover:underline">
              View All →
            </Link>
          </div>
          {inventory.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No farm inventory posted yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {inventory.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-bold text-navy">{item.farm_name}</p>
                    <p className="text-xs text-slate-500">{item.location}, {item.city}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-emerald-700">
                      {Number(item.total_weight_kg).toLocaleString("en-IN")} kg
                    </p>
                    <p className="text-xs text-slate-500">
                      Claimed {Number(item.claimed_weight_kg).toLocaleString("en-IN")} kg
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-navy">Latest Buyer Requirements</h2>
            <Link href="/admin/marketplace" className="text-xs font-bold text-orange hover:underline">
              View All →
            </Link>
          </div>
          {requirements.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No daily requirements posted yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {requirements.slice(0, 5).map((req) => (
                <div key={req.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-bold text-navy">{req.business_name}</p>
                    <p className="text-xs capitalize text-slate-500">
                      {req.party_type} · {req.location}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-orange">
                      {Number(req.required_weight_kg).toLocaleString("en-IN")} kg
                    </p>
                    <p className="text-xs capitalize text-slate-500">
                      {req.status.replace("_", " ")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
