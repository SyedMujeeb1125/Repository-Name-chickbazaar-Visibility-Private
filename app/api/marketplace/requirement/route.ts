import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCrmSession } from "@/lib/crm-auth";
import { getTodayIstDate } from "@/lib/marketplace";
import { supabase } from "@/lib/supabase";

const ALLOWED_PARTY_TYPES = new Set(["retailer", "wholesaler", "distributor"]);

export async function POST(request: Request) {
  const admin = await isAdminAuthenticated();
  const session = await getCrmSession();

  if (
    !admin &&
    (!session || !ALLOWED_PARTY_TYPES.has(session.role))
  ) {
    return NextResponse.json(
      { success: false, message: "Please sign in as a Retailer, Wholesaler, or Distributor." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const partyType = String(
      admin ? (body.partyType ?? "retailer") : session!.role
    )
      .trim()
      .toLowerCase();
    const businessName = String(body.businessName ?? session?.businessName ?? "").trim();
    const contactMobile = String(body.contactMobile ?? session?.mobile ?? "").trim();
    const location = String(body.location ?? session?.location ?? "").trim();
    const city = String(body.city ?? session?.city ?? "Bengaluru").trim() || "Bengaluru";
    const serviceTerritory = String(body.serviceTerritory ?? "").trim() || null;
    const deliverySlot = String(body.deliverySlot ?? "").trim() || null;
    const requiredWeightKg = Number(body.requiredWeightKg ?? 0);
    const requiredDate = String(body.requiredDate ?? getTodayIstDate()).trim();
    const notes = String(body.notes ?? "").trim();

    if (!ALLOWED_PARTY_TYPES.has(partyType)) {
      return NextResponse.json(
        { success: false, message: "Invalid business role." },
        { status: 400 }
      );
    }

    if (!businessName || !location || !Number.isFinite(requiredWeightKg) || requiredWeightKg <= 0) {
      return NextResponse.json(
        { success: false, message: "Business name, location, and valid weight (kg) are required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("marketplace_requirements")
      .insert({
        party_type: partyType,
        party_id: session?.sub ?? null,
        business_name: businessName,
        contact_mobile: contactMobile,
        location,
        city,
        service_territory: serviceTerritory,
        delivery_slot: deliverySlot,
        required_date: requiredDate,
        required_weight_kg: requiredWeightKg,
        fulfilled_weight_kg: 0,
        notes,
        status: "open",
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to save requirement. Ensure migration 202612300002_live_chicken_marketplace.sql is applied.",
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
