import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { getMarketplaceSnapshot } from "@/lib/marketplace";
import { CHICKBAZAAR_MARGIN_PER_KG, formatInr, getBuyerRatePerKg, getPlatformProfit } from "@/lib/pricing";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function getCrmAccounts() {
  try {
    const { data, error } = await supabase
      .from("crm_accounts")
      .select("id, role, business_name, owner_name, email, mobile, city, location, vehicle_number, status, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return { ready: false, rows: [] };
    return { ready: true, rows: data ?? [] };
  } catch {
    return { ready: false, rows: [] };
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
  const { summary, inventory, requirements, loads, schemaReady } = snapshot;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Live Chicken Marketplace Control Tower
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Unified Admin CRM for Farm Owners, Distributors, Wholesalers, and Retailers.
        </p>
      </div>

      {(!schemaReady || !accounts.ready) && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Apply migrations <code>202612300002_live_chicken_marketplace.sql</code> and{" "}
          <code>202612300003_crm_accounts.sql</code> in Supabase to activate all live CRM tables.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Available Farm Supply</p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {summary.availableSupplyKg.toLocaleString("en-IN")} kg
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Retailer Demand</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {summary.totalRetailerDemandKg.toLocaleString("en-IN")} kg
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Wholesaler Demand</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {summary.totalWholesalerDemandKg.toLocaleString("en-IN")} kg
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">CRM Accounts</p>
          <p className="mt-2 text-2xl font-extrabold text-orange-600">{accounts.rows.length}</p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Registered CRM Accounts ({accounts.rows.length})
        </h2>
        <div className="mt-3 overflow-x-auto">
          {accounts.rows.length === 0 ? (
            <p className="text-sm text-slate-500">No CRM accounts registered yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Business</th>
                  <th className="py-2 pr-4">Owner</th>
                  <th className="py-2 pr-4">City / Area</th>
                  <th className="py-2 pr-4">Vehicle</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {accounts.rows.map((acc: any) => (
                  <tr key={acc.id} className="border-b border-slate-100">
                    <td className="py-2.5 pr-4 font-bold capitalize text-navy">
                      {String(acc.role).replace("_", " ")}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold">{acc.business_name}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{acc.owner_name}</td>
                    <td className="py-2.5 pr-4 text-slate-600">
                      {acc.location ? `${acc.location}, ` : ""}
                      {acc.city}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">{acc.vehicle_number || "—"}</td>
                    <td className="py-2.5 capitalize text-emerald-700">{acc.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Farm Inventory Posts ({inventory.length})</h2>
          <div className="mt-3 space-y-2 text-sm">
            {inventory.length === 0 ? (
              <p className="text-slate-500">No farm posts yet.</p>
            ) : (
              inventory.map((item) => {
                const farmRate = item.indicative_rate_per_kg ? Number(item.indicative_rate_per_kg) : null;
                const buyerRate = getBuyerRatePerKg(farmRate);
                return (
                <div key={item.id} className="flex items-center justify-between border-b border-slate-100 py-2">
                  <div>
                    <p className="font-semibold text-slate-900">{item.farm_name}</p>
                    <p className="text-xs text-slate-500">
                      {item.location}, {item.city}
                      {farmRate ? ` · Farm ${formatInr(farmRate)} → Buyer ${formatInr(buyerRate)} (+₹${CHICKBAZAAR_MARGIN_PER_KG})` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-700">
                      {Number(item.total_weight_kg).toLocaleString("en-IN")} kg
                    </p>
                    <p className="text-xs text-slate-500">
                      Claimed: {Number(item.claimed_weight_kg).toLocaleString("en-IN")} kg · Margin: {formatInr(getPlatformProfit(item.claimed_weight_kg))}
                    </p>
                  </div>
                </div>
                );
              })
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Requirements ({requirements.length})</h2>
          <div className="mt-3 space-y-2 text-sm">
            {requirements.length === 0 ? (
              <p className="text-slate-500">No requirements posted yet.</p>
            ) : (
              requirements.map((req) => (
                <div key={req.id} className="flex items-center justify-between border-b border-slate-100 py-2">
                  <div>
                    <p className="font-semibold text-slate-900">{req.business_name}</p>
                    <p className="text-xs capitalize text-slate-500">
                      {req.party_type} · {req.location}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900">
                      {Number(req.required_weight_kg).toLocaleString("en-IN")} kg
                    </p>
                    <p className="text-xs capitalize text-slate-500">{req.status.replace("_", " ")}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Distributor Vehicle Loads ({loads.length})</h2>
        <div className="mt-3 space-y-2 text-sm">
          {loads.length === 0 ? (
            <p className="text-slate-500">No vehicle claims recorded yet.</p>
          ) : (
            loads.map((load) => (
              <div key={load.id} className="flex items-center justify-between border-b border-slate-100 py-2">
                <div>
                  <p className="font-semibold text-slate-900">{load.distributor_name}</p>
                  <p className="text-xs text-slate-500">Vehicle: {load.vehicle_number}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-orange-600">
                    {Number(load.claimed_weight_kg).toLocaleString("en-IN")} kg
                  </p>
                  <p className="text-xs capitalize text-slate-500">{load.status.replace("_", " ")}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
