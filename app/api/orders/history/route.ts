import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getLoggedInRetailerMobile,
  getMobileAuthenticatedRetailer,
} from "@/lib/retailer";
import { getOrderStatusHistory } from "@/lib/storage";
import { supabase } from "@/lib/supabase";

export async function GET(
  request: Request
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

  const { searchParams } =
    new URL(request.url);

  const orderId =
    searchParams.get("orderId");

  if (!orderId) {
    return NextResponse.json([]);
  }

  if (!admin) {
    const { data: order } = await supabase
      .from("orders")
      .select("mobile")
      .eq("id", orderId)
      .maybeSingle();

    if (!order) {
      return NextResponse.json(
        { message: "Order not found." },
        { status: 404 }
      );
    }

    if (order.mobile !== retailerMobile) {
      return NextResponse.json(
        { message: "Forbidden." },
        { status: 403 }
      );
    }
  }

  const history =
    await getOrderStatusHistory(
      orderId
    );

  return NextResponse.json(history);
}