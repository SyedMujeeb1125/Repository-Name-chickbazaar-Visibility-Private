export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { CHICKBAZAAR_MARGIN_PER_KG, formatInr, getBuyerRatePerKg } from "@/lib/pricing";
import { supabase } from "@/lib/supabase";

export default async function AdminRatesPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const { data: rates } = await supabase
    .from("daily_rates")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(30);

  const todayIst = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
          Private CRM Pricing
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-navy">
          Daily Paper Rate Management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Set the government/paper farm rate once. Wholesalers and distributors automatically see{" "}
          <strong>Farm Rate + ₹{CHICKBAZAAR_MARGIN_PER_KG}/kg</strong> inside their private CRM — never shown publicly.
        </p>
      </div>

      <form
        action="/api/admin/rates"
        method="POST"
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Effective Date
            </label>
            <input
              type="date"
              name="effective_date"
              required
              defaultValue={todayIst}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Paper / Farm Rate (₹ / kg)
            </label>
            <input
              type="number"
              name="rate"
              required
              min={1}
              step="0.5"
              placeholder="e.g. 35"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-bold outline-none focus:border-orange"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-orange px-6 py-2.5 text-sm font-bold text-white transition hover:bg-orange/90"
          >
            Publish Rate
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Example: Enter <strong>₹35</strong> → Farm sees <strong>₹35/kg</strong>, ChickBazaar keeps{" "}
          <strong>₹{CHICKBAZAAR_MARGIN_PER_KG}/kg</strong>, and Wholesalers/Distributors automatically see{" "}
          <strong>₹38/kg</strong>.
        </p>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-navy">Rate History</h2>
        {(rates ?? []).length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No rates published yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Farm Paper Rate</th>
                  <th className="py-2 pr-4">ChickBazaar Margin</th>
                  <th className="py-2">Buyer Rate (Auto)</th>
                </tr>
              </thead>
              <tbody>
                {(rates ?? []).map((row: any) => {
                  const farmRate = Number(row.rate ?? 0);
                  const buyerRate = getBuyerRatePerKg(farmRate);
                  const dateLabel = row.effective_date || row.rate_date || row.created_at;
                  return (
                    <tr key={row.id} className="border-b border-slate-100 last:border-0">
                      <td className="py-3 pr-4 text-slate-600">
                        {dateLabel ? new Date(dateLabel).toLocaleDateString("en-IN") : "—"}
                      </td>
                      <td className="py-3 pr-4 font-bold text-navy">{formatInr(farmRate)} / kg</td>
                      <td className="py-3 pr-4 font-semibold text-emerald-700">
                        +₹{CHICKBAZAAR_MARGIN_PER_KG} / kg
                      </td>
                      <td className="py-3 font-extrabold text-orange">
                        {formatInr(buyerRate)} / kg
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
