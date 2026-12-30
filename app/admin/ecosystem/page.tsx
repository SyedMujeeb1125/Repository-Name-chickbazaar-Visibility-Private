import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type ModuleStatus = {
  name: string;
  table: string;
  softwareState: string;
  infrastructureNote: string;
};

const modules: ModuleStatus[] = [
  {
    name: "Multi-City Operations",
    table: "cities",
    softwareState: "Schema & Config Ready",
    infrastructureNote: "Add and activate cities only when local farms, fleet, and ops team are ready.",
  },
  {
    name: "Product Catalogue (Chicken & Eggs)",
    table: "products",
    softwareState: "Schema Ready",
    infrastructureNote: "Live broiler is active; chilled cuts and eggs activate per city.",
  },
  {
    name: "Enterprise Procurement (HoReCa)",
    table: "enterprise_accounts",
    softwareState: "Schema Ready",
    infrastructureNote: "Contract pricing, multi-location delivery, and credit approvals.",
  },
  {
    name: "Company-Owned Poultry Farms",
    table: "owned_farm_batches",
    softwareState: "Schema Ready",
    infrastructureNote: "Distinct from partner farms; physical farm investment required separately.",
  },
  {
    name: "Egg Production & Inventory",
    table: "egg_production_logs",
    softwareState: "Schema Ready",
    infrastructureNote: "Separate product domain sharing logistics and billing infrastructure.",
  },
  {
    name: "Processing & Chilled Storage (Non-Frozen)",
    table: "chilled_storage_inventory",
    softwareState: "Schema Ready",
    infrastructureNote: "FEFO & temperature excursion alerts; physical facility & cold-chain required.",
  },
  {
    name: "Batch Traceability",
    table: "batch_traceability_events",
    softwareState: "Schema Ready",
    infrastructureNote: "Farm → Pickup → Processing → QC → Chilled Storage → Vehicle → Customer.",
  },
  {
    name: "City Fleet & Workforce Planning",
    table: "city_fleet_plans",
    softwareState: "Schema & Calculator Ready",
    infrastructureNote: "Volume-driven vehicle calculation; no fixed truck assumptions.",
  },
];

async function safeCount(table: string): Promise<number | null> {
  try {
    const { count, error } = await supabase
      .from(table)
      .select("*", { count: "exact", head: true });
    if (error) return null;
    return count ?? 0;
  } catch {
    return null;
  }
}

export default async function EcosystemHubPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const counts = await Promise.all(modules.map((m) => safeCount(m.table)));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          ChickBazaar Ecosystem Hub
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Tracks expansion modules from the additive migration{" "}
          <code className="rounded bg-slate-200 px-1.5 py-0.5 text-xs">
            202612300001_ecosystem_expansion.sql
          </code>
          . Software readiness is tracked separately from physical infrastructure rollout.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {modules.map((mod, idx) => {
          const count = counts[idx];
          return (
            <div
              key={mod.table}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {mod.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Table: <code>{mod.table}</code>
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {count === null ? "Migration Pending" : `${count} records`}
                </span>
              </div>
              <p className="mt-3 text-xs font-semibold text-emerald-700">
                {mod.softwareState}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {mod.infrastructureNote}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
