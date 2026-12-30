import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

const ALLOWED_STATUSES = new Set(["accepted", "rejected", "loaded", "collected"]);

export async function POST(
  request: Request
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  const formData: any =
  await request.formData();

  const allocationId = String(
    formData.get("allocationId") || ""
  ).trim();

  const farmId = String(
    formData.get("farmId") || ""
  ).trim();

  const acceptedBirds =
    Number(
      formData.get(
        "acceptedBirds"
      )
    );

  const status = String(
    formData.get("status") || ""
  ).trim().toLowerCase();

  if (
    !allocationId ||
    !farmId ||
    !Number.isFinite(acceptedBirds) ||
    acceptedBirds < 0 ||
    !ALLOWED_STATUSES.has(status)
  ) {
    return NextResponse.json(
      { success: false, error: "Invalid fulfillment payload." },
      { status: 400 }
    );
  }

  const remarks = String(
    formData.get("remarks") || ""
  );

  const { error } =
    await supabase
      .from(
        "farm_fulfillments"
      )
      .insert({
        allocation_id:
          allocationId,

        farm_id: farmId,

        accepted_birds:
          acceptedBirds,

        status,

        remarks
      });

  if (error) {
    return NextResponse.json({
      success: false,
      error: error.message
    });
  }

  return NextResponse.json({
    success: true
  });
}