"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, MapPin, PlusCircle, RefreshCw, Warehouse } from "lucide-react";
import type { CrmSessionPayload } from "@/lib/crm-roles";
import type { MarketplaceSnapshot } from "@/lib/marketplace";

const WEIGHT_PRESETS = [500, 1000, 2500, 5000, 10000];

export function FarmDashboardClient({ session }: { session?: CrmSessionPayload }) {
  const [snapshot, setSnapshot] = useState<MarketplaceSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [farmName, setFarmName] = useState(session?.businessName ?? "");
  const [location, setLocation] = useState(session?.location ?? "");
  const [city, setCity] = useState(session?.city ?? "Bengaluru");
  const [totalWeightKg, setTotalWeightKg] = useState("5000");
  const [indicativeRatePerKg, setIndicativeRatePerKg] = useState("");
  const [avgBirdWeightKg, setAvgBirdWeightKg] = useState("2.2");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/marketplace/state", { cache: "no-store" });
      const data = (await res.json()) as MarketplaceSnapshot;
      setSnapshot(data);
    } catch {
      setFeedback({ type: "err", text: "Unable to load live marketplace state." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/marketplace/farm-inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          farmName,
          location,
          city,
          totalWeightKg: Number(totalWeightKg),
          indicativeRatePerKg: indicativeRatePerKg ? Number(indicativeRatePerKg) : undefined,
          avgBirdWeightKg: avgBirdWeightKg ? Number(avgBirdWeightKg) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "err", text: data.message || "Failed to publish inventory." });
        return;
      }

      setFeedback({
        type: "ok",
        text: `Published ${Number(totalWeightKg).toLocaleString("en-IN")} kg from ${farmName} — now visible to distributors and wholesalers.`,
      });
      await loadData();
    } catch {
      setFeedback({ type: "err", text: "Network error while publishing inventory." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
            Farm Owners Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">
            1-Click Daily Inventory Update
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Post available live chicken weight (for example 5,000 kg) at your farm location.
            Distributors and wholesalers with vehicles see it immediately.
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
          Apply Supabase migration <code>202612300002_live_chicken_marketplace.sql</code> to activate live database storage for 1-click inventory updates.
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <form
          onSubmit={handlePublish}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 text-navy">
            <Warehouse size={20} className="text-orange" />
            <h2 className="text-xl font-extrabold">Publish Today&apos;s Stock</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Farm Name *
              </label>
              <input
                required
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                placeholder="e.g. Sri Lakshmi Poultry Farm"
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                City *
              </label>
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bengaluru"
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Farm Location / Pickup Area *
            </label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Hoskote Road, Doddaballapura"
              className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Quick Weight Select (kg)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {WEIGHT_PRESETS.map((kg) => (
                <button
                  key={kg}
                  type="button"
                  onClick={() => setTotalWeightKg(String(kg))}
                  className={`rounded-md px-3.5 py-2 text-xs font-bold transition ${
                    totalWeightKg === String(kg)
                      ? "bg-orange text-white"
                      : "bg-slate-100 text-navy hover:bg-slate-200"
                  }`}
                >
                  {kg.toLocaleString("en-IN")} kg
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Total Weight (kg) *
              </label>
              <input
                required
                type="number"
                min={1}
                step="any"
                value={totalWeightKg}
                onChange={(e) => setTotalWeightKg(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm font-bold outline-none focus:border-orange"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Avg Bird Wt (kg)
              </label>
              <input
                type="number"
                min={0.5}
                step="0.1"
                value={avgBirdWeightKg}
                onChange={(e) => setAvgBirdWeightKg(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Your Farm Rate (₹/kg)
              </label>
              <input
                type="number"
                min={0}
                step="1"
                value={indicativeRatePerKg}
                onChange={(e) => setIndicativeRatePerKg(e.target.value)}
                placeholder="Optional"
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-md p-3 text-sm font-semibold ${
                feedback.type === "ok"
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-navy/90 disabled:opacity-60"
          >
            <PlusCircle size={17} />
            {submitting ? "Publishing Inventory..." : "1-Click Publish Available Stock"}
          </button>
        </form>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs text-slate-500">Total Posted</p>
              <p className="mt-1 text-xl font-extrabold text-navy">
                {(snapshot?.summary.totalSupplyKg ?? 0).toLocaleString("en-IN")} kg
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs text-slate-500">Claimed</p>
              <p className="mt-1 text-xl font-extrabold text-orange">
                {(snapshot?.summary.claimedSupplyKg ?? 0).toLocaleString("en-IN")} kg
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs text-slate-500">Remaining</p>
              <p className="mt-1 text-xl font-extrabold text-emerald-700">
                {(snapshot?.summary.availableSupplyKg ?? 0).toLocaleString("en-IN")} kg
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-navy">Live Farm Inventory Feed</h2>
            {loading ? (
              <p className="mt-4 text-sm text-slate-500">Loading farm inventory...</p>
            ) : (snapshot?.inventory ?? []).length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No farm inventory posted yet. Use the 1-click form to publish your first batch.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {snapshot!.inventory.map((inv) => {
                  const remaining = Math.max(
                    0,
                    Number(inv.total_weight_kg) - Number(inv.claimed_weight_kg)
                  );
                  return (
                    <div
                      key={inv.id}
                      className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-navy">{inv.farm_name}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                            <MapPin size={13} /> {inv.location}, {inv.city}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold capitalize text-navy shadow-sm">
                          <CheckCircle2 size={12} className="text-emerald-600" />
                          {inv.status.replace("_", " ")}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-slate-500">Total:</span>{" "}
                          <strong>{Number(inv.total_weight_kg).toLocaleString("en-IN")} kg</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Claimed:</span>{" "}
                          <strong className="text-orange">
                            {Number(inv.claimed_weight_kg).toLocaleString("en-IN")} kg
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Available:</span>{" "}
                          <strong className="text-emerald-700">
                            {remaining.toLocaleString("en-IN")} kg
                          </strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
