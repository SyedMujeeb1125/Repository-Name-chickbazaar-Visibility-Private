"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { ROLE_META, type CrmRole } from "@/lib/crm-roles";

type Props = {
  role: Exclude<CrmRole, "admin">;
};

export function RoleLoginForm({ role }: Props) {
  const router = useRouter();
  const meta = ROLE_META[role];

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/crm/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, identifier, password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Invalid login credentials.");
        return;
      }

      router.push(data.redirectTo || meta.dashboardPath);
      router.refresh();
    } catch {
      setError("Unable to reach server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft lg:grid-cols-[0.95fr_1.05fr]">
        <div className="flex flex-col justify-between bg-navy p-8 text-white sm:p-10">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-orange">
              <ShieldCheck size={14} /> {meta.label} CRM Portal
            </p>
            <h1 className="mt-6 text-3xl font-extrabold leading-tight">
              Sign in to your {meta.label} Dashboard
            </h1>
            <p className="mt-4 text-sm leading-6 text-white/80">{meta.tagline}</p>
          </div>
          <div className="mt-10 border-t border-white/15 pt-5 text-xs text-white/70">
            Separate secure login powered by ChickBazaar Ecosystem Auth.{" "}
            <Link href="/login" className="font-bold text-orange hover:underline">
              Switch Portal
            </Link>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-8 sm:p-10">
          <div>
            <h2 className="text-2xl font-extrabold text-navy">{meta.label} Login</h2>
            <p className="mt-1 text-sm text-slate-500">
              Use your registered email or mobile number and password.
            </p>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Email or Mobile Number
            </label>
            <input
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="name@business.com or 9876543210"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange px-5 py-3 text-sm font-bold text-white transition hover:bg-orange/90 disabled:opacity-60"
          >
            <Lock size={15} />
            {loading ? "Signing In..." : `Sign In as ${meta.label}`}
            <ArrowRight size={15} />
          </button>

          <p className="text-center text-sm text-slate-600">
            New {meta.label.toLowerCase()}?{" "}
            <Link
              href={`/register?role=${role}`}
              className="font-bold text-navy hover:text-orange hover:underline"
            >
              Create Account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
