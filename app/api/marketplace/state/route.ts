import { NextResponse } from "next/server";
import { getMarketplaceSnapshot } from "@/lib/marketplace";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") || undefined;

  const snapshot = await getMarketplaceSnapshot(date);
  return NextResponse.json(snapshot);
}
