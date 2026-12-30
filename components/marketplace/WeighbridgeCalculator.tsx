"use client";

import { useState } from "react";
import { Scale } from "lucide-react";

export function WeighbridgeCalculator({
  defaultRatePerKg,
}: {
  defaultRatePerKg?: number | null;
}) {
  const [grossKg, setGrossKg] = useState("");
  const [tareKg, setTareKg] = useState("");
  const [deductionKg, setDeductionKg] = useState("0");
  const [ratePerKg, setRatePerKg] = useState(
    defaultRatePerKg && defaultRatePerKg > 0 ? String(defaultRatePerKg) : ""
  );

  const gross = Number(grossKg) || 0;
  const tare = Number(tareKg) || 0;
  const deduction = Number(deductionKg) || 0;
  const netKg = Math.max(0, Math.round((gross - tare - deduction) * 100) / 100);
  const rate = Number(ratePerKg) || 0;
  const payableAmount = Math.round(netKg * rate * 100) / 100;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 text-navy">
        <Scale size={20} className="text-orange" />
        <h2 className="text-lg font-extrabold">Weighbridge Net-Weight Calculator (kg)</h2>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Gross − Empty Vehicle (Tare) − Shrinkage/DOA = Net Payable Weight (kg).
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-500">
            Gross Weight (kg)
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={grossKg}
            onChange={(e) => setGrossKg(e.target.value)}
            placeholder="e.g. 6450"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold outline-none focus:border-orange"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-500">
            Tare / Empty (kg)
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={tareKg}
            onChange={(e) => setTareKg(e.target.value)}
            placeholder="e.g. 3200"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold outline-none focus:border-orange"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-500">
            Deduction (kg)
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={deductionKg}
            onChange={(e) => setDeductionKg(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-500">
            Buyer Rate (₹/kg)
          </label>
          <input
            type="number"
            min={0}
            step="0.5"
            value={ratePerKg}
            onChange={(e) => setRatePerKg(e.target.value)}
            placeholder="e.g. 115"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold outline-none focus:border-orange"
          />
        </div>
      </div>

      <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">Net Payable Weight</p>
          <p className="mt-1 text-2xl font-extrabold text-navy">
            {netKg.toLocaleString("en-IN")} kg
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">Total Payable Amount</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            ₹{payableAmount.toLocaleString("en-IN")}
          </p>
        </div>
      </div>
    </div>
  );
}
