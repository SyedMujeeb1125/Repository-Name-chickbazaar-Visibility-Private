import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  crmCookieName,
  crmCookieOptions,
  createCrmToken,
  getRoleDashboardPath,
  hashPassword,
  type CrmRole,
} from "@/lib/crm-auth";
import { supabase } from "@/lib/supabase";

const REGISTERABLE_ROLES = new Set<CrmRole>([
  "retailer",
  "wholesaler",
  "distributor",
  "farm_owner",
]);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const role = String(body.role ?? "").trim().toLowerCase() as CrmRole;
    const businessName = String(body.businessName ?? "").trim();
    const ownerName = String(body.ownerName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const mobile = String(body.mobile ?? "").replace(/\D/g, "");
    const password = String(body.password ?? "");
    const city = String(body.city ?? "Bengaluru").trim() || "Bengaluru";
    const location = String(body.location ?? "").trim();
    const vehicleNumber = String(body.vehicleNumber ?? "").trim().toUpperCase() || null;
    const vehicleCapacityKg = body.vehicleCapacityKg ? Number(body.vehicleCapacityKg) : null;

    if (!REGISTERABLE_ROLES.has(role)) {
      return NextResponse.json(
        { success: false, message: "Please select a valid business role." },
        { status: 400 }
      );
    }

    if (!businessName || !ownerName || !email || mobile.length < 10 || password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Business name, owner name, valid email, 10-digit mobile, and password (min 8 chars) are required.",
        },
        { status: 400 }
      );
    }

    const passwordHash = hashPassword(password);

    const { data, error } = await supabase
      .from("crm_accounts")
      .insert({
        role,
        business_name: businessName,
        owner_name: ownerName,
        email,
        mobile,
        password_hash: passwordHash,
        city,
        location,
        vehicle_number: vehicleNumber,
        vehicle_capacity_kg:
          vehicleCapacityKg && Number.isFinite(vehicleCapacityKg) ? vehicleCapacityKg : null,
        status: "active",
      })
      .select(
        "id, role, business_name, owner_name, email, mobile, city, location, vehicle_number"
      )
      .single();

    if (error) {
      const isDuplicate = error.code === "23505";
      return NextResponse.json(
        {
          success: false,
          message: isDuplicate
            ? "An account with this email or mobile already exists for this role."
            : "Unable to create account. Ensure migration 202612300003_crm_accounts.sql is applied in Supabase.",
        },
        { status: isDuplicate ? 409 : 500 }
      );
    }

    const token = createCrmToken({
      sub: data.id,
      role: data.role as CrmRole,
      businessName: data.business_name,
      ownerName: data.owner_name,
      email: data.email,
      mobile: data.mobile,
      city: data.city,
      location: data.location,
      vehicleNumber: data.vehicle_number,
    });

    const cookieStore = await cookies();
    cookieStore.set(crmCookieName, token, crmCookieOptions());

    return NextResponse.json({
      success: true,
      user: data,
      redirectTo: getRoleDashboardPath(data.role as CrmRole),
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid registration payload." },
      { status: 400 }
    );
  }
}
