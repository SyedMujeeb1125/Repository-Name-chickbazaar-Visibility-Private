"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, MapPin, PlusCircle, RefreshCw, Store } from "lucide-react";
import {
  BENGALURU_TERRITORIES,
  RETAILER_DELIVERY_SLOTS,
  getRequirementWindowStatus,
} from "@/lib/bengaluru";
import type { CrmSessionPayload } from "@/lib/crm-roles";
import type { MarketplaceSnapshot } from "@/lib/marketplace";

const RETAILER_PRESETS = [50, 100, 150, 200, 500];

export function RetailerRequirementClient({ session }: { session?: CrmSessionPayload }) {
  const [snapshot, setSnapshot] = useState<MarketplaceSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [partyType, setPartyType] = useState<"retailer" | "wholesaler">(
    session?.role === "wholesaler" ? "wholesaler" : "retailer"
  );
  const [businessName, setBusinessName] = useState(session?.businessName ?? "");
  const [contactMobile, setContactMobile] = useState(session?.mobile ?? "");
  const [location, setLocation] = useState(session?.location ?? "");
  const [city, setCity] = useState(session?.city ?? "Bengaluru");
  const [serviceTerritory, setServiceTerritory] = useState<string>(BENGALURU_TERRITORIES[0]);
  const [deliverySlot, setDeliverySlot] = useState<string>(RETAILER_DELIVERY_SLOTS[0]);
  const [requiredWeightKg, setRequiredWeightKg] = useState("100");
  const windowStatus = getRequirementWindowStatus();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/marketplace/state", { cache: "no-store" });
      setSnapshot((await res.json()) as MarketplaceSnapshot);
    } catch {
      setFeedback({ type: "err", text: "Unable to load live requirements." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/marketplace/requirement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partyType,
          businessName,
          contactMobile,
          location,
          city,
          serviceTerritory,
          deliverySlot,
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
        text: `Daily requirement of ${Number(requiredWeightKg).toLocaleString("en-IN")} kg posted for ${businessName}.`,
      });
      await loadData();
    } catch {
      setFeedback({ type: "err", text: "Network error while saving requirement." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
            Retailers &amp; Wholesalers Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">
            1-Click Daily Requirement Update
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Update how many kilograms of live chicken you need today. Distributors picking up from
            farms see your requirement right in their portal.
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

      <div
        className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
          windowStatus.isOpen
            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
            : "border-amber-200 bg-amber-50 text-amber-900"
        }`}
      >
        <Clock size={18} className="mt-0.5 shrink-0" />
        <div>
          <p className="font-bold">{windowStatus.label}</p>
          <p className="mt-0.5 text-xs opacity-90">{windowStatus.detail}</p>
        </div>
      </div>

      {!snapshot?.schemaReady && !loading && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Apply Supabase migration <code>202612300002_live_chicken_marketplace.sql</code> to enable live requirement posting.
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 text-navy">
            <Store size={20} className="text-orange" />
            <h2 className="text-xl font-extrabold">Post Your Requirement</h2>
          </div>

          {!session && (
            <div className="flex gap-2">
              {(["retailer", "wholesaler"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setPartyType(type)}
                  className={`rounded-md px-4 py-2 text-xs font-bold capitalize ${
                    partyType === type
                      ? "bg-navy text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Shop / Business Name *
              </label>
              <input
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Fresh Meat Mart"
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Mobile Number
              </label>
              <input
                value={contactMobile}
                onChange={(e) => setContactMobile(e.target.value)}
                placeholder="Optional contact number"
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Delivery Area / Address *
              </label>
              <input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Indiranagar 100ft Rd"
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
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Service Territory (Bengaluru)
              </label>
              <select
                value={serviceTerritory}
                onChange={(e) => setServiceTerritory(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange"
              >
                {BENGALURU_TERRITORIES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Preferred Delivery Slot
              </label>
              <select
                value={deliverySlot}
                onChange={(e) => setDeliverySlot(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange"
              >
                {RETAILER_DELIVERY_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Quick Weight Select (kg)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {RETAILER_PRESETS.map((kg) => (
                <button
                  key={kg}
                  type="button"
                  onClick={() => setRequiredWeightKg(String(kg))}
                  className={`rounded-md px-3.5 py-2 text-xs font-bold ${
                    requiredWeightKg === String(kg)
                      ? "bg-orange text-white"
                      : "bg-slate-100 text-navy hover:bg-slate-200"
                  }`}
                >
                  {kg} kg
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Required Weight (kg) *
            </label>
            <input
              required
              type="number"
              min={1}
              value={requiredWeightKg}
              onChange={(e) => setRequiredWeightKg(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm font-bold outline-none focus:border-orange"
            />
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-orange px-5 py-3 text-sm font-bold text-white transition hover:bg-orange/90 disabled:opacity-60"
          >
            <PlusCircle size={17} />
            {submitting ? "Posting Requirement..." : "1-Click Post Daily Requirement"}
          </button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-navy">Live Requirements Feed</h2>
          {loading ? (
            <p className="mt-4 text-sm text-slate-500">Loading requirements...</p>
          ) : (snapshot?.requirements ?? []).length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No daily requirements posted yet. Submit your requirement on the left to make it visible to distributors.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {snapshot!.requirements.map((req) => (
                <div
                  key={req.id}
                  className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-navy">{req.business_name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                        <MapPin size={13} /> {req.location}, {req.city} ·{" "}
                        <span className="capitalize">{req.party_type}</span>
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold capitalize text-navy shadow-sm">
                      <CheckCircle2 size={12} className="text-emerald-600" />
                      {req.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-extrabold text-orange">
                    {Number(req.required_weight_kg).toLocaleString("en-IN")} kg requested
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
