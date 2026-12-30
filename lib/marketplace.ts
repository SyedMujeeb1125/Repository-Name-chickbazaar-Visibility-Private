import { supabase } from "@/lib/supabase";

export type MarketplaceFarmInventory = {
  id: string;
  farm_id: string | null;
  farm_name: string;
  location: string;
  city: string;
  available_date: string;
  total_weight_kg: number;
  claimed_weight_kg: number;
  avg_bird_weight_kg: number | null;
  indicative_rate_per_kg: number | null;
  notes: string;
  status: "available" | "partially_claimed" | "fully_claimed" | "closed";
  created_at: string;
  updated_at: string;
};

export type MarketplaceRequirement = {
  id: string;
  party_type: "retailer" | "wholesaler" | "distributor";
  party_id: string | null;
  business_name: string;
  contact_mobile: string;
  location: string;
  city: string;
  required_date: string;
  required_weight_kg: number;
  fulfilled_weight_kg: number;
  claimed_by_name: string | null;
  vehicle_number: string | null;
  source_inventory_id: string | null;
  notes: string;
  status: "open" | "claimed" | "picked_up" | "delivered" | "cancelled";
  created_at: string;
  updated_at: string;
};

export type MarketplaceLoad = {
  id: string;
  inventory_id: string;
  distributor_name: string;
  vehicle_number: string;
  claimed_weight_kg: number;
  status: "claimed" | "picked_up" | "delivering" | "completed" | "cancelled";
  created_at: string;
  updated_at: string;
};

export type MarketplaceSnapshot = {
  schemaReady: boolean;
  inventory: MarketplaceFarmInventory[];
  requirements: MarketplaceRequirement[];
  loads: MarketplaceLoad[];
  summary: {
    totalSupplyKg: number;
    claimedSupplyKg: number;
    availableSupplyKg: number;
    totalRetailerDemandKg: number;
    totalWholesalerDemandKg: number;
    openRetailerCount: number;
    activeFarmPosts: number;
    activeLoads: number;
  };
};

export function getTodayIstDate(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.filter((p) => p.type !== "literal").map((p) => [p.type, p.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

export async function getMarketplaceSnapshot(
  dateFilter?: string
): Promise<MarketplaceSnapshot> {
  const emptySummary = {
    totalSupplyKg: 0,
    claimedSupplyKg: 0,
    availableSupplyKg: 0,
    totalRetailerDemandKg: 0,
    totalWholesalerDemandKg: 0,
    openRetailerCount: 0,
    activeFarmPosts: 0,
    activeLoads: 0,
  };

  try {
    let invQuery = supabase
      .from("marketplace_farm_inventory")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    let reqQuery = supabase
      .from("marketplace_requirements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    const loadsQuery = supabase
      .from("marketplace_loads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (dateFilter) {
      invQuery = invQuery.eq("available_date", dateFilter);
      reqQuery = reqQuery.eq("required_date", dateFilter);
    }

    const [invRes, reqRes, loadsRes] = await Promise.all([
      invQuery,
      reqQuery,
      loadsQuery,
    ]);

    if (invRes.error || reqRes.error || loadsRes.error) {
      return {
        schemaReady: false,
        inventory: [],
        requirements: [],
        loads: [],
        summary: emptySummary,
      };
    }

    const inventory = (invRes.data ?? []) as MarketplaceFarmInventory[];
    const requirements = (reqRes.data ?? []) as MarketplaceRequirement[];
    const loads = (loadsRes.data ?? []) as MarketplaceLoad[];

    const totalSupplyKg = inventory.reduce(
      (sum, row) => sum + Number(row.total_weight_kg || 0),
      0
    );
    const claimedSupplyKg = inventory.reduce(
      (sum, row) => sum + Number(row.claimed_weight_kg || 0),
      0
    );
    const totalRetailerDemandKg = requirements
      .filter((r) => r.party_type === "retailer" && r.status !== "cancelled")
      .reduce((sum, row) => sum + Number(row.required_weight_kg || 0), 0);
    const totalWholesalerDemandKg = requirements
      .filter(
        (r) =>
          (r.party_type === "wholesaler" || r.party_type === "distributor") &&
          r.status !== "cancelled"
      )
      .reduce((sum, row) => sum + Number(row.required_weight_kg || 0), 0);

    return {
      schemaReady: true,
      inventory,
      requirements,
      loads,
      summary: {
        totalSupplyKg,
        claimedSupplyKg,
        availableSupplyKg: Math.max(0, totalSupplyKg - claimedSupplyKg),
        totalRetailerDemandKg,
        totalWholesalerDemandKg,
        openRetailerCount: requirements.filter(
          (r) => r.party_type === "retailer" && r.status === "open"
        ).length,
        activeFarmPosts: inventory.filter((i) => i.status !== "closed").length,
        activeLoads: loads.filter((l) => l.status !== "cancelled" && l.status !== "completed").length,
      },
    };
  } catch {
    return {
      schemaReady: false,
      inventory: [],
      requirements: [],
      loads: [],
      summary: emptySummary,
    };
  }
}
