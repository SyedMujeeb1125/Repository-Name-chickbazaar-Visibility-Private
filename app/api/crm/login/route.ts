import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  crmCookieName,
  crmCookieOptions,
  createCrmToken,
  getRoleDashboardPath,
  verifyPassword,
  type CrmRole,
} from "@/lib/crm-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { supabase } from "@/lib/supabase";

const ALLOWED_ROLES = new Set<CrmRole>([
  "retailer",
  "wholesaler",
  "distributor",
  "farm_owner",
]);

export async function POST(request: Request) {
  try {
    const clientKey =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

    const limit = await checkRateLimit({
      key: clientKey,
      action: "crm_login",
      maxRequests: 15,
      windowMinutes: 15,
    });

    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, message: "Too many login attempts. Please wait and try again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const role = String(body.role ?? "").trim().toLowerCase() as CrmRole;
    const identifier = String(body.identifier ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!ALLOWED_ROLES.has(role) || !identifier || !password) {
      return NextResponse.json(
        { success: false, message: "Role, email/mobile, and password are required." },
        { status: 400 }
      );
    }

    const isEmail = identifier.includes("@");
    const query = supabase
      .from("crm_accounts")
      .select("*")
      .eq("role", role)
      .eq(isEmail ? "email" : "mobile", isEmail ? identifier : identifier.replace(/\D/g, ""))
      .maybeSingle();

    const { data: account, error } = await query;

    if (error) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to verify login. Ensure migration 202612300003_crm_accounts.sql is applied.",
        },
        { status: 500 }
      );
    }

    if (!account || account.status !== "active" || !verifyPassword(password, account.password_hash)) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials for this portal." },
        { status: 401 }
      );
    }

    const token = createCrmToken({
      sub: account.id,
      role: account.role as CrmRole,
      businessName: account.business_name,
      ownerName: account.owner_name,
      email: account.email,
      mobile: account.mobile,
      city: account.city,
      location: account.location,
      vehicleNumber: account.vehicle_number,
    });

    const cookieStore = await cookies();
    cookieStore.set(crmCookieName, token, crmCookieOptions());

    return NextResponse.json({
      success: true,
      redirectTo: getRoleDashboardPath(account.role as CrmRole),
      user: {
        id: account.id,
        role: account.role,
        businessName: account.business_name,
        ownerName: account.owner_name,
        email: account.email,
        mobile: account.mobile,
        city: account.city,
        location: account.location,
        vehicleNumber: account.vehicle_number,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid login request." },
      { status: 400 }
    );
  }
}
