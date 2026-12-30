import { redirect } from "next/navigation";
import { AdminMarketplaceClient } from "@/components/admin/AdminMarketplaceClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { getMarketplaceSnapshot } from "@/lib/marketplace";
import { formatInr, getPlatformProfit } from "@/lib/pricing";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function getCrmAccounts() {
  try {
    const { data, error } = await supabase
      .from("crm_accounts")
      .select("id, role, business_name, owner_name, city, location, vehicle_number, status")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) return [];
    return data ?? [];
  } catch {
    return [];
  }
}

export default async function AdminMarketplacePage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const [snapshot, accounts] = await Promise.all([
    getMarketplaceSnapshot(),
    getCrmAccounts(),
  ]);
  const { summary, inventory, requirements, loads } = snapshot;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
          Live Marketplace
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-navy">
          Automated Supply &amp; Demand Board
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Search and filter live farm stock (kg), buyer requirements (kg), partner vehicle claims, and registered CRM accounts.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Available Supply</p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {summary.availableSupplyKg.toLocaleString("en-IN")} kg
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Open Demand</p>
          <p className="mt-2 text-2xl font-extrabold text-orange">
            {(summary.totalRetailerDemandKg + summary.totalWholesalerDemandKg).toLocaleString("en-IN")} kg
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Auto Margin Earned</p>
          <p className="mt-2 text-2xl font-extrabold text-navy">
            {formatInr(getPlatformProfit(summary.claimedSupplyKg))}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">CRM Accounts</p>
          <p className="mt-2 text-2xl font-extrabold text-navy">{accounts.length}</p>
        </div>
      </div>

      <AdminMarketplaceClient
        inventory={inventory}
        requirements={requirements}
        loads={loads}
        accounts={accounts}
      />
    </div>
  );
}
