import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCrmSession } from "@/lib/crm-auth";
import { supabase } from "@/lib/supabase";

const REQUIREMENT_TRANSITIONS: Record<string, string[]> = {
  open: ["claimed"],
  claimed: ["picked_up"],
  picked_up: ["delivered"],
  delivered: [],
  cancelled: [],
};

export async function POST(request: Request) {
  const admin = await isAdminAuthenticated();
  const session = await getCrmSession();

  if (
    !admin &&
    (!session || (session.role !== "distributor" && session.role !== "wholesaler"))
  ) {
    return NextResponse.json(
      { success: false, message: "Distributor or Wholesaler login required." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const action = String(body.action ?? "claim_farm").trim();

    if (action === "claim_farm") {
      const inventoryId = String(body.inventoryId ?? "").trim();
      const distributorName = String(body.distributorName ?? session?.businessName ?? "").trim();
      const vehicleNumber = String(body.vehicleNumber ?? session?.vehicleNumber ?? "")
        .trim()
        .toUpperCase();
      const claimedWeightKg = Number(body.claimedWeightKg ?? 0);

      if (
        !inventoryId ||
        !distributorName ||
        !vehicleNumber ||
        !Number.isFinite(claimedWeightKg) ||
        claimedWeightKg <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Inventory, business name, vehicle number, and valid weight are required.",
          },
          { status: 400 }
        );
      }

      const { data: inv, error: invError } = await supabase
        .from("marketplace_farm_inventory")
        .select("*")
        .eq("id", inventoryId)
        .single();

      if (invError || !inv) {
        return NextResponse.json(
          { success: false, message: "Farm inventory post not found." },
          { status: 404 }
        );
      }

      const remaining = Number(inv.total_weight_kg) - Number(inv.claimed_weight_kg);
      if (claimedWeightKg > remaining) {
        return NextResponse.json(
          { success: false, message: `Only ${remaining} kg is currently available at this farm.` },
          { status: 409 }
        );
      }

      const newClaimed = Number(inv.claimed_weight_kg) + claimedWeightKg;
      const newStatus =
        newClaimed >= Number(inv.total_weight_kg) ? "fully_claimed" : "partially_claimed";

      const { error: updateError } = await supabase
        .from("marketplace_farm_inventory")
        .update({
          claimed_weight_kg: newClaimed,
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", inventoryId)
        .eq("claimed_weight_kg", inv.claimed_weight_kg);

      if (updateError) {
        return NextResponse.json({ success: false, message: updateError.message }, { status: 500 });
      }

      const { data: load, error: loadError } = await supabase
        .from("marketplace_loads")
        .insert({
          inventory_id: inventoryId,
          distributor_name: distributorName,
          vehicle_number: vehicleNumber,
          claimed_weight_kg: claimedWeightKg,
          status: "claimed",
        })
        .select("*")
        .single();

      if (loadError) {
        return NextResponse.json({ success: false, message: loadError.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, load });
    }

    if (action === "update_requirement_status") {
      const requirementId = String(body.requirementId ?? "").trim();
      const targetStatus = String(body.status ?? "").trim().toLowerCase();
      const claimedByName = String(body.claimedByName ?? session?.businessName ?? "").trim();
      const vehicleNumber = String(body.vehicleNumber ?? session?.vehicleNumber ?? "")
        .trim()
        .toUpperCase();

      if (!requirementId || !targetStatus) {
        return NextResponse.json(
          { success: false, message: "Requirement ID and target status are required." },
          { status: 400 }
        );
      }

      const { data: existing, error: fetchError } = await supabase
        .from("marketplace_requirements")
        .select("id, status, required_weight_kg")
        .eq("id", requirementId)
        .single();

      if (fetchError || !existing) {
        return NextResponse.json(
          { success: false, message: "Requirement not found." },
          { status: 404 }
        );
      }

      const allowedNext = REQUIREMENT_TRANSITIONS[String(existing.status).toLowerCase()] ?? [];
      if (!allowedNext.includes(targetStatus)) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid status transition: ${existing.status} -> ${targetStatus}.`,
          },
          { status: 409 }
        );
      }

      const updates: Record<string, unknown> = {
        status: targetStatus,
        updated_at: new Date().toISOString(),
      };
      if (claimedByName) updates.claimed_by_name = claimedByName;
      if (vehicleNumber) updates.vehicle_number = vehicleNumber;
      if (targetStatus === "delivered") {
        updates.fulfilled_weight_kg = Number(existing.required_weight_kg);
      }

      const { data, error } = await supabase
        .from("marketplace_requirements")
        .update(updates)
        .eq("id", requirementId)
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, requirement: data });
    }

    return NextResponse.json(
      { success: false, message: "Unsupported action." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }
}
