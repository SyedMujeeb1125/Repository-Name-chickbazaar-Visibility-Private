import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

const ALLOWED_ZONES = new Set(["north", "south", "east", "west", "central"]);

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

  const retailerId = String(
    formData.get("retailerId") || ""
  ).trim();

  const zone = String(
    formData.get("zone") || ""
  ).trim().toLowerCase();

  if (!retailerId || !ALLOWED_ZONES.has(zone)) {
    return NextResponse.json(
      { success: false, error: "Invalid retailerId or zone." },
      { status: 400 }
    );
  }

  const { error } =
    await supabase
      .from("retailers")
      .update({
        zone
      })
      .eq("id", retailerId);

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true
  });
}