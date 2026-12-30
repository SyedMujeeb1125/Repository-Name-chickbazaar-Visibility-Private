import { NextResponse } from "next/server";
import { getCrmSession } from "@/lib/crm-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCrmSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.sub,
      role: session.role,
      businessName: session.businessName,
      ownerName: session.ownerName,
      email: session.email,
      mobile: session.mobile,
      city: session.city,
      location: session.location,
      vehicleNumber: session.vehicleNumber ?? null,
    },
  });
}
