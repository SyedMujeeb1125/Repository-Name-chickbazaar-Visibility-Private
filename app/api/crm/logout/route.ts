import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { crmCookieName } from "@/lib/crm-auth";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete(crmCookieName);
  return NextResponse.json({ success: true });
}
