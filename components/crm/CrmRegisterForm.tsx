"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Store, Truck, Users, Warehouse } from "lucide-react";
import type { CrmRole } from "@/lib/crm-roles";

type RegisterRole = Exclude<CrmRole, "admin">;

const ROLE_OPTIONS: { value: RegisterRole; label: string; icon: typeof Store }[] = [
  { value: "farm_owner", label: "Farm Owner", icon: Warehouse },
  { value: "distributor", label: "Distributor", icon: Truck },
  { value: "wholesaler", label: "Wholesaler", icon: Users },
  { value: "retailer", label: "Retailer", icon: Store },
];

export function CrmRegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") as RegisterRole | null;

  const [role, setRole] = useState<RegisterRole>(
    initialRole && ROLE_OPTIONS.some((r) => r.value === initialRole)
      ? initialRole
      : "retailer"
  );
  const [businessName, setBusinessName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [location, setLocation] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleCapacityKg, setVehicleCapacityKg] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const needsVehicle = role === "distributor" || role === "wholesaler";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/crm/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          businessName,
          ownerName,
          email,
          mobile,
          password,
          city,
          location,
          vehicleNumber: needsVehicle ? vehicleNumber : undefined,
          vehicleCapacityKg: needsVehicle && vehicleCapacityKg ? Number(vehicleCapacityKg) : undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Registration failed.");
        return;
      }

      router.push(data.redirectTo || "/");
      router.refresh();
    } catch {
      setError("Network error during registration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-soft sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
          Join ChickBazaar
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-navy">
          Create Your CRM Account
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Select your role to get instant access to your dedicated dashboard.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Select Business Role *
            </label>
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {ROLE_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRole(value)}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-bold transition ${
                    role === value
                      ? "border-orange bg-orange/10 text-orange"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <Icon size={18} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Business / Farm / Shop Name *
              </label>
              <input
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Owner / Contact Name *
              </label>
              <input
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Email Address *
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Mobile Number *
              </label>
              <input
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile number"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                City *
              </label>
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Area / Address *
              </label>
              <input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Pickup or delivery location"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange"
              />
            </div>
          </div>

          {needsVehicle && (
            <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  Vehicle Number
                </label>
                <input
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  placeholder="e.g. KA01AB1234"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm uppercase outline-none focus:border-orange"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  Vehicle Capacity (kg)
                </label>
                <input
                  type="number"
                  min={0}
                  value={vehicleCapacityKg}
                  onChange={(e) => setVehicleCapacityKg(e.target.value)}
                  placeholder="e.g. 2000"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Password (min 8 characters) *
            </label>
            <input
              required
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-navy/90 disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Create Account & Open CRM"}
            <ArrowRight size={15} />
          </button>

          <p className="text-center text-sm text-slate-600">
            Already registered?{" "}
            <Link href="/login" className="font-bold text-orange hover:underline">
              Choose your Login Portal
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
