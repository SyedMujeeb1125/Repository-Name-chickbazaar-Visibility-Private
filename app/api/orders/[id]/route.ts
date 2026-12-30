import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getLoggedInRetailerMobile,
  getMobileAuthenticatedRetailer,
} from "@/lib/retailer";
import { readDb } from "@/lib/storage";

export async function GET(
  request: Request,
  context: {
    params: Promise<{
      id: string;
    }>;
  }
) {
  const admin = await isAdminAuthenticated();
  const retailerMobile =
    getMobileAuthenticatedRetailer(request) ||
    (await getLoggedInRetailerMobile());

  if (!admin && !retailerMobile) {
    return NextResponse.json(
      { message: "Unauthorized." },
      { status: 401 }
    );
  }

  const { id } =
    await context.params;

  const db = await readDb();

  const order =
    db.orders.find(
      (o: any) => o.id === id
    );

  if (!order) {
    return NextResponse.json(
      {
        message:
          "Order not found"
      },
      { status: 404 }
    );
  }

  if (!admin && order.mobile !== retailerMobile) {
    return NextResponse.json(
      { message: "Forbidden." },
      { status: 403 }
    );
  }

  // Enforce architecture boundary: never expose farm identity to retailers.
  if (!admin) {
    const { assignedFarm: _assignedFarm, ...retailerSafeOrder } = order;
    return NextResponse.json(retailerSafeOrder);
  }

  return NextResponse.json(order);
}