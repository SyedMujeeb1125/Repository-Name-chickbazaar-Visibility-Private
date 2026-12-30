"use client";

import { useCallback, useEffect, useState } from "react";
import { Clock, MapPin, RefreshCw, Store, Truck, Warehouse } from "lucide-react";
import { WeighbridgeCalculator } from "@/components/marketplace/WeighbridgeCalculator";
import { BENGALURU_TERRITORIES } from "@/lib/bengaluru";
import type { CrmSessionPayload } from "@/lib/crm-roles";
import type { MarketplaceSnapshot } from "@/lib/marketplace";

const REQ_PRESETS = [500, 1000, 2000, 3000, 5000];

export function DistributorDashboardClient({ session }: { session?: CrmSessionPayload }) {
  const [snapshot, setSnapshot] = useState<MarketplaceSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [distributorName, setDistributorName] = useState(session?.businessName ?? "");
  const [vehicleNumber, setVehicleNumber] = useState(session?.vehicleNumber ?? "");
  const [location, setLocation] = useState(session?.location ?? "");
  const [requiredWeightKg, setRequiredWeightKg] = useState("1000");
  const [territoryFilter, setTerritoryFilter] = useState("All");
  const [claimWeights, setClaimWeights] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/marketplace/state", { cache: "no-store" });
      setSnapshot((await res.json()) as MarketplaceSnapshot);
    } catch {
      setFeedback({ type: "err", text: "Unable to load live marketplace data." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePostRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/marketplace/requirement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        partyType: "wholesaler",
        businessName: distributorName,
        location,
        requiredWeightKg: Number(requiredWeightKg),
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setFeedback({ type: "err", text: data.message || "Unable to post requirement." });
      return;
    }
    setFeedback({
      type: "ok",
      text: `Requirement of ${Number(requiredWeightKg).toLocaleString("en-IN")} kg updated for ${distributorName}.`,
    });
    await loadData();
  };

  const handleClaimFarm = async (inventoryId: string, maxAvailable: number) => {
    setFeedback(null);
    const kg = Number(claimWeights[inventoryId] || Math.min(500, maxAvailable));
    if (!distributorName.trim() || !vehicleNumber.trim()) {
      setFeedback({
        type: "err",
        text: "Enter your Distributor/Wholesaler Name and Vehicle Number at the top before claiming farm stock.",
      });
      return;
    }

    const res = await fetch("/api/marketplace/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "claim_farm",
        inventoryId,
        distributorName,
        vehicleNumber,
        claimedWeightKg: kg,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setFeedback({ type: "err", text: data.message || "Claim failed." });
      return;
    }
    setFeedback({
      type: "ok",
      text: `Claimed ${kg.toLocaleString("en-IN")} kg for vehicle ${vehicleNumber.toUpperCase()}. Ready for farm pickup.`,
    });
    await loadData();
  };

  const handleRetailerStatus = async (
    requirementId: string,
    status: "claimed" | "picked_up" | "delivered"
  ) => {
    setFeedback(null);
    const res = await fetch("/api/marketplace/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_requirement_status",
        requirementId,
        status,
        claimedByName: distributorName || undefined,
        vehicleNumber: vehicleNumber || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setFeedback({ type: "err", text: data.message || "Status update failed." });
      return;
    }
    setFeedback({ type: "ok", text: `Retailer requirement updated to "${status.replace("_", " ")}".` });
    await loadData();
  };

  const retailerReqs = (snapshot?.requirements ?? []).filter((r) => {
    if (r.party_type !== "retailer") return false;
    if (territoryFilter === "All") return true;
    const t = String((r as any).service_territory ?? "").toLowerCase();
    return t === territoryFilter.toLowerCase();
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
            Distributors &amp; Wholesalers Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">
            Claim Farm Stock &amp; Deliver to Retailers
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            View live farm inventory by location, post your daily purchasing requirement in one click,
            and fulfill listed retailer requirements with your vehicle.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-navy hover:bg-slate-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {!snapshot?.schemaReady && !loading && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Apply Supabase migration <code>202612300002_live_chicken_marketplace.sql</code> to enable live claims and deliveries.
        </div>
      )}

      {feedback && (
        <div
          className={`rounded-lg p-3.5 text-sm font-semibold ${
            feedback.type === "ok"
              ? "bg-emerald-50 text-emerald-800"
              : "bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form
        onSubmit={handlePostRequirement}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-2 text-navy">
          <Truck size={20} className="text-orange" />
          <h2 className="text-lg font-extrabold">Your Vehicle &amp; 1-Click Daily Requirement</h2>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-4">
          <input
            required
            value={distributorName}
            onChange={(e) => setDistributorName(e.target.value)}
            placeholder="Business / Wholesaler Name *"
            className="rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange"
          />
          <input
            required
            value={vehicleNumber}
            onChange={(e) => setVehicleNumber(e.target.value)}
            placeholder="Vehicle No. (e.g. KA01AB1234) *"
            className="rounded-md border border-slate-300 px-3 py-2.5 text-sm uppercase outline-none focus:border-orange"
          />
          <input
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Operating Area / Hub *"
            className="rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange"
          />
          <input
            required
            type="number"
            min={1}
            value={requiredWeightKg}
            onChange={(e) => setRequiredWeightKg(e.target.value)}
            placeholder="Required Weight (kg)"
            className="rounded-md border border-slate-300 px-3 py-2.5 text-sm font-bold outline-none focus:border-orange"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {REQ_PRESETS.map((kg) => (
              <button
                key={kg}
                type="button"
                onClick={() => setRequiredWeightKg(String(kg))}
                className={`rounded-md px-3 py-1.5 text-xs font-bold ${
                  requiredWeightKg === String(kg)
                    ? "bg-orange text-white"
                    : "bg-slate-100 text-navy hover:bg-slate-200"
                }`}
              >
                {kg.toLocaleString("en-IN")} kg
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="rounded-md bg-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-navy/90"
          >
            Update My Daily Requirement
          </button>
        </div>
      </form>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-navy">
            <Warehouse size={20} className="text-emerald-600" />
            <h2 className="text-lg font-extrabold">Available Farm Inventory</h2>
          </div>

          {(snapshot?.inventory ?? []).length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No farm stock available right now. Check back after farm owners post daily inventory.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {snapshot!.inventory.map((inv) => {
                const available = Math.max(
                  0,
                  Number(inv.total_weight_kg) - Number(inv.claimed_weight_kg)
                );
                return (
                  <div key={inv.id} className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-navy">{inv.farm_name}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                          <MapPin size={13} /> {inv.location}, {inv.city}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-700">
                          {available.toLocaleString("en-IN")} kg left
                        </span>
                        {(inv as any).buyer_rate_per_kg && (
                          <p className="mt-1 text-xs font-extrabold text-navy">
                            ₹{Number((inv as any).buyer_rate_per_kg).toLocaleString("en-IN")} / kg
                          </p>
                        )}
                      </div>
                    </div>

                    {available > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={available}
                          value={claimWeights[inv.id] ?? String(Math.min(500, available))}
                          onChange={(e) =>
                            setClaimWeights((prev) => ({ ...prev, [inv.id]: e.target.value }))
                          }
                          className="w-28 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => handleClaimFarm(inv.id, available)}
                          className="rounded-md bg-orange px-4 py-1.5 text-xs font-bold text-white hover:bg-orange/90"
                        >
                          Claim Load (kg)
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-navy">
            <Store size={20} className="text-blue-600" />
            <h2 className="text-lg font-extrabold">Listed Retailer Requirements</h2>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {["All", ...BENGALURU_TERRITORIES].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTerritoryFilter(t)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                  territoryFilter === t
                    ? "border-navy bg-navy text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {t === "All" ? "All Bengaluru" : t.replace(" Bengaluru", "")}
              </button>
            ))}
          </div>

          {retailerReqs.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No retailer requirements posted yet today.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {retailerReqs.map((req) => (
                <div key={req.id} className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-navy">{req.business_name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                        <MapPin size={13} /> {req.location}, {req.city}
                      </p>
                      {(req as any).delivery_slot && (
                        <p className="mt-1 inline-flex items-center gap-1 rounded bg-orange/10 px-2 py-0.5 text-[11px] font-bold text-orange">
                          <Clock size={11} /> Slot: {(req as any).delivery_slot}
                        </p>
                      )}
                    </div>
                    <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-extrabold text-blue-700">
                      {Number(req.required_weight_kg).toLocaleString("en-IN")} kg
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold capitalize text-slate-600">
                      Status: <strong>{req.status.replace("_", " ")}</strong>
                      {req.vehicle_number ? ` · ${req.vehicle_number}` : ""}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {req.status === "open" && (
                        <button
                          type="button"
                          onClick={() => handleRetailerStatus(req.id, "claimed")}
                          className="rounded bg-navy px-2.5 py-1 text-xs font-bold text-white"
                        >
                          Claim Order
                        </button>
                      )}
                      {req.status === "claimed" && (
                        <button
                          type="button"
                          onClick={() => handleRetailerStatus(req.id, "picked_up")}
                          className="rounded bg-orange px-2.5 py-1 text-xs font-bold text-white"
                        >
                          Mark Picked Up
                        </button>
                      )}
                      {req.status === "picked_up" && (
                        <button
                          type="button"
                          onClick={() => handleRetailerStatus(req.id, "delivered")}
                          className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white"
                        >
                          Mark Delivered
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <WeighbridgeCalculator />
    </div>
  );
}
