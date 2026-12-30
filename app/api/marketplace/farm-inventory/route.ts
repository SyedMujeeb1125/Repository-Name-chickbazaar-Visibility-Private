import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCrmSession } from "@/lib/crm-auth";
import { getTodayIstDate } from "@/lib/marketplace";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  const admin = await isAdminAuthenticated();
  const session = await getCrmSession();

  if (!admin && (!session || session.role !== "farm_owner")) {
    return NextResponse.json(
      { success: false, message: "Farm Owner login required to publish inventory." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const farmName = String(body.farmName ?? session?.businessName ?? "").trim();
    const location = String(body.location ?? session?.location ?? "").trim();
    const city = String(body.city ?? session?.city ?? "Bengaluru").trim() || "Bengaluru";
    const totalWeightKg = Number(body.totalWeightKg ?? 0);
    const availableDate = String(body.availableDate ?? getTodayIstDate()).trim();
    const avgBirdWeightKg =
      body.avgBirdWeightKg !== undefined && body.avgBirdWeightKg !== ""
        ? Number(body.avgBirdWeightKg)
        : null;
    const indicativeRatePerKg =
      body.indicativeRatePerKg !== undefined && body.indicativeRatePerKg !== ""
        ? Number(body.indicativeRatePerKg)
        : null;
    const notes = String(body.notes ?? "").trim();

    if (!farmName || !location || !Number.isFinite(totalWeightKg) || totalWeightKg <= 0) {
      return NextResponse.json(
        { success: false, message: "Farm name, location, and valid weight (kg) are required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("marketplace_farm_inventory")
      .insert({
        farm_id: session?.sub ?? null,
        farm_name: farmName,
        location,
        city,
        available_date: availableDate,
        total_weight_kg: totalWeightKg,
        claimed_weight_kg: 0,
        avg_bird_weight_kg: Number.isFinite(avgBirdWeightKg as number) ? avgBirdWeightKg : null,
        indicative_rate_per_kg: Number.isFinite(indicativeRatePerKg as number)
          ? indicativeRatePerKg
          : null,
        notes,
        status: "available",
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to save farm inventory. Ensure migration 202612300002_live_chicken_marketplace.sql is applied.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, item: data });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }
}
