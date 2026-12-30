"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { MarketplaceFarmInventory, MarketplaceLoad, MarketplaceRequirement } from "@/lib/marketplace";
import { CHICKBAZAAR_MARGIN_PER_KG, formatInr, getBuyerRatePerKg, getPlatformProfit } from "@/lib/pricing";

type CrmAccountRow = {
  id: string;
  role: string;
  business_name: string;
  owner_name: string;
  city: string;
  location: string;
  vehicle_number: string | null;
  status: string;
};

type Props = {
  inventory: MarketplaceFarmInventory[];
  requirements: MarketplaceRequirement[];
  loads: MarketplaceLoad[];
  accounts: CrmAccountRow[];
};

type TabKey = "inventory" | "requirements" | "loads" | "accounts";

export function AdminMarketplaceClient({
  inventory,
  requirements,
  loads,
  accounts,
}: Props) {
  const [tab, setTab] = useState<TabKey>("inventory");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const q = search.trim().toLowerCase();

  const filteredInventory = useMemo(
    () =>
      inventory.filter((item) => {
        if (statusFilter !== "all" && item.status !== statusFilter) return false;
        if (!q) return true;
        return (
          item.farm_name.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q)
        );
      }),
    [inventory, q, statusFilter]
  );

  const filteredRequirements = useMemo(
    () =>
      requirements.filter((req) => {
        if (statusFilter !== "all" && req.status !== statusFilter) return false;
        if (!q) return true;
        return (
          req.business_name.toLowerCase().includes(q) ||
          req.party_type.toLowerCase().includes(q) ||
          req.location.toLowerCase().includes(q) ||
          req.city.toLowerCase().includes(q)
        );
      }),
    [requirements, q, statusFilter]
  );

  const filteredLoads = useMemo(
    () =>
      loads.filter((load) => {
        if (statusFilter !== "all" && load.status !== statusFilter) return false;
        if (!q) return true;
        return (
          load.distributor_name.toLowerCase().includes(q) ||
          load.vehicle_number.toLowerCase().includes(q)
        );
      }),
    [loads, q, statusFilter]
  );

  const filteredAccounts = useMemo(
    () =>
      accounts.filter((acc) => {
        if (statusFilter !== "all" && acc.role !== statusFilter) return false;
        if (!q) return true;
        return (
          acc.business_name.toLowerCase().includes(q) ||
          acc.owner_name.toLowerCase().includes(q) ||
          acc.role.toLowerCase().includes(q) ||
          acc.city.toLowerCase().includes(q) ||
          (acc.vehicle_number ?? "").toLowerCase().includes(q)
        );
      }),
    [accounts, q, statusFilter]
  );

  const tabs: { key: TabKey; label: string; count: number }[] = [
    { key: "inventory", label: "Farm Stock", count: inventory.length },
    { key: "requirements", label: "Requirements", count: requirements.length },
    { key: "loads", label: "Vehicle Claims", count: loads.length },
    { key: "accounts", label: "CRM Accounts", count: accounts.length },
  ];

  const statusPills =
    tab === "inventory"
      ? ["all", "available", "partially_claimed", "fully_claimed"]
      : tab === "requirements"
        ? ["all", "open", "claimed", "picked_up", "delivered"]
        : tab === "loads"
          ? ["all", "claimed", "picked_up", "delivering", "completed"]
          : ["all", "farm_owner", "distributor", "wholesaler", "retailer"];

  const switchTab = (next: TabKey) => {
    setTab(next);
    setStatusFilter("all");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => switchTab(t.key)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                tab === t.key
                  ? "bg-navy text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search farm, buyer, city, vehicle..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-orange focus:bg-white"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {statusPills.map((pill) => (
          <button
            key={pill}
            type="button"
            onClick={() => setStatusFilter(pill)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize transition ${
              statusFilter === pill
                ? "border-orange bg-orange/10 text-orange"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {pill.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          {tab === "inventory" && (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Farm</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Posted (kg)</th>
                  <th className="px-5 py-3">Claimed (kg)</th>
                  <th className="px-5 py-3">Farm → Buyer (+₹{CHICKBAZAAR_MARGIN_PER_KG})</th>
                  <th className="px-5 py-3">Margin</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                      No farm stock posts match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((item) => {
                    const fRate = item.indicative_rate_per_kg ? Number(item.indicative_rate_per_kg) : null;
                    const bRate = getBuyerRatePerKg(fRate);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-bold text-navy">{item.farm_name}</td>
                        <td className="px-5 py-3 text-slate-600">{item.location}, {item.city}</td>
                        <td className="px-5 py-3 font-semibold">{Number(item.total_weight_kg).toLocaleString("en-IN")} kg</td>
                        <td className="px-5 py-3 text-orange font-semibold">{Number(item.claimed_weight_kg).toLocaleString("en-IN")} kg</td>
                        <td className="px-5 py-3 text-xs font-semibold">
                          {fRate ? `${formatInr(fRate)} → ${formatInr(bRate)}` : "—"}
                        </td>
                        <td className="px-5 py-3 font-bold text-emerald-700">
                          {formatInr(getPlatformProfit(item.claimed_weight_kg))}
                        </td>
                        <td className="px-5 py-3 capitalize text-xs font-semibold text-slate-600">
                          {item.status.replace("_", " ")}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {tab === "requirements" && (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Business</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Required (kg)</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRequirements.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                      No buyer requirements match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredRequirements.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-bold text-navy">{req.business_name}</td>
                      <td className="px-5 py-3 capitalize text-slate-600">{req.party_type}</td>
                      <td className="px-5 py-3 text-slate-600">{req.location}, {req.city}</td>
                      <td className="px-5 py-3 font-bold text-orange">
                        {Number(req.required_weight_kg).toLocaleString("en-IN")} kg
                      </td>
                      <td className="px-5 py-3 text-slate-600">{req.vehicle_number || "—"}</td>
                      <td className="px-5 py-3 capitalize text-xs font-semibold text-slate-600">
                        {req.status.replace("_", " ")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {tab === "loads" && (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Distributor / Wholesaler</th>
                  <th className="px-5 py-3">Vehicle No.</th>
                  <th className="px-5 py-3">Claimed (kg)</th>
                  <th className="px-5 py-3">Auto Margin</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLoads.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      No vehicle claims match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredLoads.map((load) => (
                    <tr key={load.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-bold text-navy">{load.distributor_name}</td>
                      <td className="px-5 py-3 text-slate-600">{load.vehicle_number}</td>
                      <td className="px-5 py-3 font-semibold">{Number(load.claimed_weight_kg).toLocaleString("en-IN")} kg</td>
                      <td className="px-5 py-3 font-bold text-emerald-700">
                        +{formatInr(getPlatformProfit(load.claimed_weight_kg))}
                      </td>
                      <td className="px-5 py-3 capitalize text-xs font-semibold text-slate-600">
                        {load.status.replace("_", " ")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {tab === "accounts" && (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Business</th>
                  <th className="px-5 py-3">Owner</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">City / Area</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAccounts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                      No CRM accounts match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredAccounts.map((acc) => (
                    <tr key={acc.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-bold text-navy">{acc.business_name}</td>
                      <td className="px-5 py-3 text-slate-600">{acc.owner_name}</td>
                      <td className="px-5 py-3 capitalize font-semibold text-navy">{acc.role.replace("_", " ")}</td>
                      <td className="px-5 py-3 text-slate-600">{acc.location ? `${acc.location}, ` : ""}{acc.city}</td>
                      <td className="px-5 py-3 text-slate-600">{acc.vehicle_number || "—"}</td>
                      <td className="px-5 py-3 capitalize text-xs font-bold text-emerald-700">{acc.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
