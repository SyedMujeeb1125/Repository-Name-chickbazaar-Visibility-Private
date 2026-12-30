import { NextResponse } from "next/server";
import {
  getLoggedInRetailerMobile,
  getMobileAuthenticatedRetailer,
} from "@/lib/retailer";
import {
  addRetailerLocation,
  createId
} from "@/lib/storage";

export async function POST(
  request: Request
) {
  const authenticatedMobile =
    getMobileAuthenticatedRetailer(request) ||
    (await getLoggedInRetailerMobile());

  if (!authenticatedMobile) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  const formData: any =
  await request.formData();

  const shopName = String(formData.get("shopName") || "").trim();
  const address = String(formData.get("address") || "").trim();

  if (!shopName || !address) {
    return NextResponse.json(
      { success: false, message: "Shop name and address are required." },
      { status: 400 }
    );
  }

  await addRetailerLocation({
    id: createId("shop"),

    retailerMobile: authenticatedMobile,

    shopName,

    contactPerson:
      String(
        formData.get(
          "contactPerson"
        ) || ""
      ),

    mobile:
      String(
        formData.get("mobile") ||
          ""
      ),

    address:
      String(
        formData.get("address")
      ),

    latitude: Number(
      formData.get("latitude")
    ),

    longitude: Number(
      formData.get("longitude")
    ),

    createdAt:
      new Date().toISOString()
  });

  return NextResponse.json({
    success: true
  });
}