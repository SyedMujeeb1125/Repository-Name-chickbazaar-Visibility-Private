import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCrmSession } from "@/lib/crm-auth";
import { getMarketplaceSnapshot } from "@/lib/marketplace";
import { getBuyerRatePerKg } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") || undefined;

  const [snapshot, isAdmin, session] = await Promise.all([
    getMarketplaceSnapshot(date),
    isAdminAuthenticated(),
    getCrmSession(),
  ]);

  const isAuthenticated = isAdmin || Boolean(session);
  const isFarmOwner = session?.role === "farm_owner";

  // Privacy rule: prices are visible ONLY to authenticated CRM/Admin users.
  // Farm owners see farm rate; Distributors/Wholesalers see buyer rate (farm + ₹3/kg).
  // Admin sees both rates + automatic margin.
  const inventory = snapshot.inventory.map((item) => {
    const farmRate = item.indicative_rate_per_kg ? Number(item.indicative_rate_per_kg) : null;
    const buyerRate = getBuyerRatePerKg(farmRate);

    if (!isAuthenticated) {
      return {
        ...item,
        indicative_rate_per_kg: null,
        buyer_rate_per_kg: null,
      };
    }

    if (isAdmin) {
      return {
        ...item,
        indicative_rate_per_kg: farmRate,
        buyer_rate_per_kg: buyerRate,
      };
    }

    if (isFarmOwner) {
      return {
        ...item,
        indicative_rate_per_kg: farmRate,
        buyer_rate_per_kg: null,
      };
    }

    // Distributors, wholesalers, retailers see ONLY the buyer rate (farm + ₹3/kg)
    return {
      ...item,
      indicative_rate_per_kg: null,
      buyer_rate_per_kg: buyerRate,
    };
  });

  return NextResponse.json({
    ...snapshot,
    authenticated: isAuthenticated,
    viewerRole: isAdmin ? "admin" : session?.role ?? null,
    inventory,
  });
}
